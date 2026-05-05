const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'backend');

const dirs = [
  'models',
  'controllers',
  'routes',
  'middleware',
  'config'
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
      "seed": "node seed.js"
    },
    "dependencies": {
      "bcryptjs": "^2.4.3",
      "cors": "^2.8.5",
      "dotenv": "^16.3.1",
      "express": "^4.18.2",
      "jsonwebtoken": "^9.0.2",
      "mongoose": "^7.5.0"
    },
    "devDependencies": {
      "nodemon": "^3.0.1"
    }
  }, null, 2),
  '.env': "PORT=5000\nMONGO_URI=mongodb://127.0.0.1:27017/church-cms\nJWT_SECRET=supersecretjwtkey_cms_2026",
  'server.js': `const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/pastor', require('./routes/pastorRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/wardleader', require('./routes/wardLeaderRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));`,

  'config/db.js': `const mongoose = require('mongoose');
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1);
  }
};
module.exports = connectDB;`,

  'models/User.js': `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Pastor', 'Admin Team', 'Ward Leader'], required: true },
  ward: { type: String }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);`,

  'models/Attendance.js': `const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: { type: Date, required: true, default: Date.now },
  member_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Excused'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);`,

  'models/Report.js': `const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  leader_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);`,

  'models/Point.js': `const mongoose = require('mongoose');

const pointSchema = new mongoose.Schema({
  leader_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true },
  reason: { type: String, required: true },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Point', pointSchema);`,

  'middleware/authMiddleware.js': `const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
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

  'controllers/authController.js': `const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'controllers/adminController.js': `const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Point = require('../models/Point');

exports.getMembers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addMember = async (req, res) => {
  const { name, email, password, role, ward } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    const user = await User.create({ name, email, password, role, ward });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateMember = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteMember = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.markAttendance = async (req, res) => {
  const { date, member_id, status } = req.body;
  try {
    const attendance = await Attendance.create({ date, member_id, status });
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.assignPoints = async (req, res) => {
  const { leader_id, score, reason } = req.body;
  try {
    const point = await Point.create({ leader_id, score, reason });
    res.status(201).json(point);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'controllers/pastorController.js': `const Attendance = require('../models/Attendance');
const Report = require('../models/Report');
const Point = require('../models/Point');
const User = require('../models/User');

exports.getStats = async (req, res) => {
  try {
    const totalMembers = await User.countDocuments();
    const reportsCount = await Report.countDocuments();
    const attendanceCount = await Attendance.countDocuments({ status: 'Present' });
    
    // Aggregate points per leader
    const points = await Point.aggregate([
      { $group: { _id: '$leader_id', totalPoints: { $sum: '$score' } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'leader' } },
      { $unwind: '$leader' },
      { $project: { name: '$leader.name', totalPoints: 1 } },
      { $sort: { totalPoints: -1 } }
    ]);

    res.json({ totalMembers, reportsCount, attendanceCount, leaderboard: points });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find().populate('leader_id', 'name ward').sort('-date');
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};`,

  'controllers/wardLeaderController.js': `const Report = require('../models/Report');
const Attendance = require('../models/Attendance');
const Point = require('../models/Point');

exports.submitReport = async (req, res) => {
  const { content } = req.body;
  try {
    const report = await Report.create({ leader_id: req.user._id, content });
    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ leader_id: req.user._id }).sort('-date');
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyPoints = async (req, res) => {
  try {
    const points = await Point.find({ leader_id: req.user._id }).sort('-date');
    res.json(points);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({ member_id: req.user._id }).sort('-date');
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

  'seed.js': `const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('DB Connected for Seeding');
    await User.deleteMany();
    await User.create([
      { name: 'Pastor John', email: 'pastor@cms.com', password: 'password123', role: 'Pastor' },
      { name: 'Admin Alice', email: 'admin@cms.com', password: 'password123', role: 'Admin Team' },
      { name: 'Leader Bob', email: 'leader@cms.com', password: 'password123', role: 'Ward Leader', ward: 'North Ward' },
    ]);
    console.log('Data Seeded');
    process.exit();
  })
  .catch(err => console.log(err));`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(baseDir, filepath), content);
}
console.log("Backend files generated successfully.");
