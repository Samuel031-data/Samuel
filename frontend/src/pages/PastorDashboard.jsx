import React, { useEffect, useState } from 'react';
import api from '../utils/axios';
import { motion } from 'framer-motion';
import { Bar } from 'react-chartjs-2';
import 'chart.js/auto';

const PastorDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/pastor/stats').then(res => setStats(res.data)).catch(console.error);
  }, []);

  if (!stats) return <div className="p-6">Loading...</div>;

  const chartData = {
    labels: stats.leaderboard.map(l => l.name),
    datasets: [{
      label: 'Leader Points',
      data: stats.leaderboard.map(l => l.totalPoints),
      backgroundColor: '#4f46e5',
      borderRadius: 4
    }]
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Pastor Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Total Members', value: stats.totalMembers, color: 'bg-blue-100 text-blue-800' },
          { title: 'Reports Submitted', value: stats.reportsCount, color: 'bg-green-100 text-green-800' },
          { title: 'Total Attendance', value: stats.attendanceCount, color: 'bg-purple-100 text-purple-800' }
        ].map((stat, idx) => (
          <motion.div 
            key={idx} 
            whileHover={{ y: -5, scale: 1.02 }}
            className={`p-6 rounded-xl shadow-sm ${stat.color} flex flex-col justify-center border border-gray-100 bg-white`}
          >
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{stat.title}</p>
            <h3 className="text-3xl font-bold mt-2 text-gray-800">{stat.value}</h3>
          </motion.div>
        ))}
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm mt-8 border border-gray-100">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Leader Performance</h2>
        <div className="h-64">
          <Bar data={chartData} options={{ maintainAspectRatio: false, responsive: true }} />
        </div>
      </div>
    </motion.div>
  );
};
export default PastorDashboard;