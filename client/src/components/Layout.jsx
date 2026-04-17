import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiHome, FiSearch, FiCompass, FiBarChart2, FiDatabase,
  FiMoon, FiSun, FiMenu, FiX, FiHeart, FiClock
} from 'react-icons/fi';
import { useTheme } from '../utils/ThemeContext';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: <FiHome /> },
    { name: 'Search', path: '/search', icon: <FiSearch /> },
    { name: 'Recommend', path: '/recommend', icon: <FiCompass /> },
    { name: 'Analytics', path: '/analytics', icon: <FiBarChart2 /> },
    { name: 'Favorites', path: '/favorites', icon: <FiHeart /> },
    { name: 'History', path: '/history', icon: <FiClock /> },
    { name: 'Admin', path: '/admin', icon: <FiDatabase /> },
  ];

  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-dark-surface shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static flex flex-col`}>
      <div className="flex items-center justify-between p-6 border-b dark:border-slate-700">
        <Link to="/" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
          BookSense
        </Link>
        <button className="md:hidden text-slate-500 dark:text-slate-400" onClick={() => setIsOpen(false)}>
          <FiX size={24} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className={isActive ? 'text-primary-500' : ''}>{link.icon}</span>
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t dark:border-slate-700">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          {isDarkMode ? <FiSun /> : <FiMoon />}
          <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </div>
  );
};

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-dark-bg">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center p-4 bg-white dark:bg-dark-surface shadow-sm">
          <button onClick={() => setIsSidebarOpen(true)} className="text-slate-600 dark:text-slate-300">
            <FiMenu size={24} />
          </button>
          <h1 className="ml-4 text-xl font-bold text-primary-600 dark:text-primary-400">BookSense</h1>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={useLocation().pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      
      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
