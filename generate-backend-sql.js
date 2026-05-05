const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const baseDir = path.join(__dirname, 'backend');

// Ensure directories exist
const dirs = [
  'controllers',
  'routes',
  'middleware',
  'prisma'
];

dirs.forEach(dir => fs.mkdirSync(path.join(baseDir, dir), { recursive: true }));

const files = {
  'package.json': JSON.stringify({
    "name": "cms-backend",
    "version": "1.0.0",
    "main": "server.js",
    "scripts": {
      "start": "node server.js",
      "dev": "nodemon server.js",
      "db:push": "npx prisma db push",
      "seed": "node prisma/seed.js"
    },
    "dependencies": {
      "@prisma/client": "^5.0.0",
      "bcryptjs": "^2.4.3",
      "cors": "^2.8.5",
      "dotenv": "^16.3.1",
      "express": "^4.18.2",
      "jsonwebtoken": "^9.0.2"
    },
    "devDependencies": {
      "nodemon": "^3.0.1",
      "prisma": "^5.0.0"
    }
  }, null, 2),
  
  '.env': "PORT=5000\nDATABASE_URL=\"postgresql://user:password@localhost:5432/church_cms?schema=public\"\nJWT_SECRET=supersecretjwtkey_cms_2026",
  
  'prisma/schema.prisma': `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id         Int          @id @default(autoincrement())
  name       String
  email      String       @unique
  password   String
  role       String       // 'Pastor', 'Admin Team', 'Ward Leader'
  ward       String?
  createdAt  DateTime     @default(now())
  updatedAt  DateTime     @updatedAt
  reports    Report[]
  attendance Attendance[]
  points     Point[]
}

model Attendance {
  id        Int      @id @default(autoincrement())
  date      DateTime @default(now())
  memberId  Int
  status    String   // 'Present', 'Absent', 'Excused'
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  member    User     @relation(fields: [memberId], references: [id])
}

model Report {
  id        Int      @id @default(autoincrement())
  leaderId  Int
  content   String
  date      DateTime @default(now())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  leader    User     @relation(fields: [leaderId], references: [id])
}

model Point {
  id        Int      @id @default(autoincrement())
  leaderId  Int
  score     Int
  reason    String
  date      DateTime @default(now())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  leader    User     @relation(fields: [leaderId], references: [id])
}`,

  'server.js': `const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Set prisma in req so we can use it in routes
const prisma = new PrismaClient();
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/pastor', require('./routes/pastorRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/wardleader', require('./routes/wardLeaderRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));`,

  'middleware/authMiddleware.js': `const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await prisma.user.findUnique({ where: { id: decoded.id } });
      delete req.user.password;
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'User role not authorized' });
    }
    next();
  };
};

module.exports = { protect, authorize };`,

  'controllers/authController.js': `const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id, // using _id on frontend so mapping it here
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'controllers/adminController.js': `const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

exports.getMembers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, ward: true }
    });
    // map id to _id for frontend compatibility
    res.json(users.map(u => ({ ...u, _id: u.id })));
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addMember = async (req, res) => {
  const { name, email, password, role, ward } = req.body;
  try {
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role, ward }
    });
    res.status(201).json({ ...user, _id: user.id });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateMember = async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: req.body,
      select: { id: true, name: true, email: true, role: true, ward: true }
    });
    res.json({ ...user, _id: user.id });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteMember = async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.markAttendance = async (req, res) => {
  const { date, member_id, status } = req.body;
  try {
    const attendance = await prisma.attendance.create({
      data: { date: date ? new Date(date) : undefined, memberId: member_id, status }
    });
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.assignPoints = async (req, res) => {
  const { leader_id, score, reason } = req.body;
  try {
    const point = await prisma.point.create({
      data: { leaderId: leader_id, score, reason }
    });
    res.status(201).json(point);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'controllers/pastorController.js': `const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getStats = async (req, res) => {
  try {
    const totalMembers = await prisma.user.count();
    const reportsCount = await prisma.report.count();
    const attendanceCount = await prisma.attendance.count({ where: { status: 'Present' } });
    
    // Aggregate points per leader using raw SQL or grouping
    const groupPoints = await prisma.point.groupBy({
      by: ['leaderId'],
      _sum: { score: true },
      orderBy: { _sum: { score: 'desc' } }
    });

    const leaderboard = await Promise.all(groupPoints.map(async (p) => {
      const leader = await prisma.user.findUnique({ where: { id: p.leaderId }, select: { name: true } });
      return {
        _id: p.leaderId,
        name: leader.name,
        totalPoints: p._sum.score
      };
    }));

    res.json({ totalMembers, reportsCount, attendanceCount, leaderboard });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await prisma.report.findMany({
      include: { leader: { select: { name: true, ward: true } } },
      orderBy: { date: 'desc' }
    });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'controllers/wardLeaderController.js': `const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.submitReport = async (req, res) => {
  const { content } = req.body;
  try {
    const report = await prisma.report.create({
      data: { leaderId: req.user.id, content }
    });
    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyReports = async (req, res) => {
  try {
    const reports = await prisma.report.findMany({
      where: { leaderId: req.user.id },
      orderBy: { date: 'desc' }
    });
    // Map id to _id
    res.json(reports.map(r => ({ ...r, _id: r.id })));
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyPoints = async (req, res) => {
  try {
    const points = await prisma.point.findMany({
      where: { leaderId: req.user.id },
      orderBy: { date: 'desc' }
    });
    res.json(points);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const attendance = await prisma.attendance.findMany({
      where: { memberId: req.user.id },
      orderBy: { date: 'desc' }
    });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'routes/authRoutes.js': `const express = require('express');
const { login } = require('../controllers/authController');
const router = express.Router();
router.post('/login', login);
module.exports = router;`,

  'routes/adminRoutes.js': `const express = require('express');
const { getMembers, addMember, updateMember, deleteMember, markAttendance, assignPoints } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('Admin Team', 'Pastor'));

router.route('/members').get(getMembers).post(addMember);
router.route('/members/:id').put(updateMember).delete(deleteMember);
router.post('/attendance', markAttendance);
router.post('/points', assignPoints);

module.exports = router;`,

  'routes/pastorRoutes.js': `const express = require('express');
const { getStats, getReports } = require('../controllers/pastorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('Pastor'));

router.get('/stats', getStats);
router.get('/reports', getReports);

module.exports = router;`,

  'routes/wardLeaderRoutes.js': `const express = require('express');
const { submitReport, getMyReports, getMyPoints, getMyAttendance } = require('../controllers/wardLeaderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('Ward Leader', 'Admin Team', 'Pastor'));

router.route('/reports').post(submitReport).get(getMyReports);
router.get('/points', getMyPoints);
router.get('/attendance', getMyAttendance);

module.exports = router;`,

  'prisma/seed.js': `const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const salt = await bcrypt.genSalt(10);
  const password = await bcrypt.hash('password123', salt);

  await prisma.user.createMany({
    data: [
      { name: 'Pastor John', email: 'pastor@cms.com', password, role: 'Pastor' },
      { name: 'Admin Alice', email: 'admin@cms.com', password, role: 'Admin Team' },
      { name: 'Leader Bob', email: 'leader@cms.com', password, role: 'Ward Leader', ward: 'North Ward' },
    ],
    skipDuplicates: true
  });
  console.log('Database Seeded');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });`
};

for (const [filepath, content] of Object.entries(files)) {
  const fullPath = path.join(baseDir, filepath);
  fs.writeFileSync(fullPath, content);
}
console.log("SQL Backend files generated successfully.");
