const express = require('express');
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
app.listen(PORT, () => console.log('Server running on port ' + PORT));