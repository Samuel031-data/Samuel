const { PrismaClient } = require('@prisma/client');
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
};