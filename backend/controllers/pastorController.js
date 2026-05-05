const { PrismaClient } = require('@prisma/client');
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
};