const { PrismaClient } = require('@prisma/client');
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
};