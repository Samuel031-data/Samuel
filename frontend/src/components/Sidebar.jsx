import React from 'react';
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
                  `flex items-center gap-4 p-3 rounded-lg transition-colors ${isActive ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-800'}`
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
export default Sidebar;