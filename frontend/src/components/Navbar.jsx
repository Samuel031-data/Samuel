import React, { useContext } from 'react';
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
export default Navbar;