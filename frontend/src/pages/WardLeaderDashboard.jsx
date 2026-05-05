import React, { useState, useEffect } from 'react';
import api from '../utils/axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const WardLeaderDashboard = () => {
  const [reports, setReports] = useState([]);
  const [content, setContent] = useState('');

  const fetchReports = () => {
    api.get('/wardleader/reports').then(res => setReports(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const submitReport = async (e) => {
    e.preventDefault();
    try {
      await api.post('/wardleader/reports', { content });
      toast.success('Report Submitted!');
      setContent('');
      fetchReports();
    } catch (err) {
      toast.error('Failed to submit report');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Ward Leader Area</h1>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Submit Weekly Report</h2>
        <form onSubmit={submitReport}>
          <textarea
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary transition"
            rows="4"
            placeholder="Type your report here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          ></textarea>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-4 bg-primary text-white px-6 py-2 rounded-lg shadow"
          >
            Submit Report
          </motion.button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">My Recent Reports</h2>
        <div className="space-y-4">
          {reports.map((report, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              key={report._id} 
              className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition bg-gray-50"
            >
              <p className="text-gray-800">{report.content}</p>
              <p className="text-xs text-gray-400 mt-2">{new Date(report.date).toLocaleDateString()}</p>
            </motion.div>
          ))}
          {reports.length === 0 && <p className="text-gray-500">No reports submitted yet.</p>}
        </div>
      </div>
    </motion.div>
  );
};
export default WardLeaderDashboard;