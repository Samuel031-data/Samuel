const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'frontend');
const srcDir = path.join(baseDir, 'src');

const dirs = [
  'context',
  'components',
  'pages',
  'utils'
];

dirs.forEach(dir => fs.mkdirSync(path.join(srcDir, dir), { recursive: true }));

const files = {
  'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5',
        secondary: '#10b981',
        dark: '#1e293b',
        light: '#f8fafc',
      }
    },
  },
  plugins: [],
}`,

  'src/index.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #f8fafc;
  font-family: 'Inter', sans-serif;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: #f1f1f1; 
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1; 
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #94a3b8; 
}`,

  'src/utils/axios.js': `import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

export default api;`,

  'src/context/AuthContext.jsx': `import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('userInfo', JSON.stringify(data));
    localStorage.setItem('token', data.token);
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};`,

  'src/components/Sidebar.jsx': `import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiUsers, FiFileText, FiLogOut } from 'react-icons/fi';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ isOpen }) => {
  const { user, logout } = useContext(AuthContext);

  const getLinks = () => {
    if (user?.role === 'Pastor') return [{ name: 'Dashboard', path: '/', icon: <FiHome /> }];
    if (user?.role === 'Admin Team') return [{ name: 'Dashboard', path: '/', icon: <FiHome /> }];
    if (user?.role === 'Ward Leader') return [{ name: 'Dashboard', path: '/', icon: <FiHome /> }];
    return [];
  };

  return (
    <motion.div
      initial={{ width: isOpen ? 240 : 80 }}
      animate={{ width: isOpen ? 240 : 80 }}
      className="h-screen bg-dark text-white flex flex-col justify-between overflow-hidden shadow-xl"
    >
      <div>
        <div className="p-5 flex items-center justify-center border-b border-gray-700">
          <h2 className="text-2xl font-bold font-sans text-primary whitespace-nowrap">
            {isOpen ? 'Church CMS' : 'CMS'}
          </h2>
        </div>
        <ul className="mt-6">
          {getLinks().map((link) => (
            <li key={link.name} className="px-4 py-2">
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  \`flex items-center gap-4 p-3 rounded-lg transition-colors \${isActive ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-800'}\`
                }
              >
                <span className="text-xl">{link.icon}</span>
                {isOpen && <span>{link.name}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-4 border-t border-gray-700">
        <button onClick={logout} className="w-full flex items-center justify-center gap-2 p-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
          <FiLogOut />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </motion.div>
  );
};
export default Sidebar;`,

  'src/components/Navbar.jsx': `import React, { useContext } from 'react';
import { FiMenu, FiBell } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(AuthContext);
  return (
    <nav className="bg-white shadow-sm h-16 flex items-center justify-between px-6">
      <button onClick={toggleSidebar} className="text-gray-600 hover:text-gray-900 focus:outline-none">
        <FiMenu size={24} />
      </button>
      <div className="flex items-center gap-6">
        <motion.div whileHover={{ scale: 1.1 }} className="relative text-gray-500 cursor-pointer hover:text-primary transition">
          <FiBell size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
        </motion.div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;`,

  'src/components/Layout.jsx': `import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
  const [isOpen, setIsOpen] = useState(true);
  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <div className="flex h-screen bg-light">
      <Sidebar isOpen={isOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar toggleSidebar={toggleSidebar} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-light p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default Layout;`,

  'src/pages/Login.jsx': `import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Login Successful!');
      navigate('/');
    } catch (err) {
      toast.error('Invalid Credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary opacity-10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-secondary opacity-10 rounded-full blur-3xl"></div>

      <motion.div 
        initial={{ opacity: 0, y: 50 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-2xl relative z-10"
      >
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Church CMS
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to your account
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <input
                type="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm transition"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm transition"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition shadow-lg"
            >
              Sign in
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
export default Login;`,

  'src/pages/PastorDashboard.jsx': `import React, { useEffect, useState } from 'react';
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
            className={\`p-6 rounded-xl shadow-sm \${stat.color} flex flex-col justify-center border border-gray-100 bg-white\`}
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
export default PastorDashboard;`,

  'src/pages/AdminDashboard.jsx': `import React, { useEffect, useState } from 'react';
import api from '../utils/axios';
import { motion } from 'framer-motion';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [members, setMembers] = useState([]);

  const fetchMembers = () => {
    api.get('/admin/members').then(res => setMembers(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure?')) {
      try {
        await api.delete(\`/admin/members/\${id}\`);
        toast.success('Member deleted');
        fetchMembers();
      } catch (err) {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <button className="bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-600 transition">
          + Add Member
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ward</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {members.map((member, i) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={member._id} 
                className="hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{member.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {member.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.ward || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-indigo-600 hover:text-indigo-900 mr-4"><FiEdit2 /></button>
                  <button onClick={() => handleDelete(member._id)} className="text-red-600 hover:text-red-900"><FiTrash2 /></button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};
export default AdminDashboard;`,

  'src/pages/WardLeaderDashboard.jsx': `import React, { useState, useEffect } from 'react';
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
export default WardLeaderDashboard;`,

  'src/App.jsx': `import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import PastorDashboard from './pages/PastorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WardLeaderDashboard from './pages/WardLeaderDashboard';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const DashboardRouter = () => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'Pastor') return <PastorDashboard />;
  if (user?.role === 'Admin Team') return <AdminDashboard />;
  if (user?.role === 'Ward Leader') return <WardLeaderDashboard />;
  return <Navigate to="/login" />;
};

const AppContent = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<DashboardRouter />} />
        </Route>
      </Routes>
      <ToastContainer position="bottom-right" />
    </BrowserRouter>
  );
};

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;`,

  'src/main.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);`
};

for (const [filepath, content] of Object.entries(files)) {
  const fullPath = path.join(baseDir, filepath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}
console.log("Frontend files generated successfully.");
