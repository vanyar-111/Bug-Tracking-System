import { Link, useLocation } from 'react-router';
import { Bug, LogOut, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export const Navigation: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully!');
    window.location.href = '/';
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="bg-white border-b border-[#DEE2E6] h-16 fixed top-0 left-0 right-0 z-50 shadow-sm"
    >
      <div className="max-w-[1440px] mx-auto px-6 h-full flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-[#212529] group">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
          >
            <Bug className="w-6 h-6 text-[#0D6EFD]" />
          </motion.div>
          <span className="group-hover:text-[#0D6EFD] transition-colors">Bug Tracker</span>
        </Link>

        {/* Center Navigation */}
        <div className="flex items-center gap-8">
          {[
            { path: '/dashboard', label: 'Dashboard' },
            { path: '/bugs', label: 'All Bugs' },
            { path: '/report', label: 'Report Bug' }
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="relative text-sm font-medium transition-colors group"
            >
              <span className={isActive(item.path) ? 'text-[#0D6EFD]' : 'text-[#6C757D] group-hover:text-[#212529]'}>
                {item.label}
              </span>
              {isActive(item.path) && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-[#0D6EFD]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Search Bar & User Menu */}
        <div className="flex items-center gap-4">
          <motion.div 
            className="relative"
            animate={{ width: searchFocused ? 280 : 256 }}
            transition={{ duration: 0.2 }}
          >
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
              searchFocused ? 'text-[#0D6EFD]' : 'text-[#6C757D]'
            }`} />
            <input
              type="text"
              placeholder="Search bugs..."
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full h-10 pl-10 pr-4 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
            />
          </motion.div>

          {/* User Menu */}
          <div className="relative" ref={menuRef}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 text-sm font-medium text-[#212529] hover:text-[#0D6EFD] transition-colors"
            >
              <motion.div 
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="w-8 h-8 rounded-full bg-[#0D6EFD] text-white flex items-center justify-center font-semibold shadow-md"
              >
                {currentUser?.name.charAt(0)}
              </motion.div>
              <span>{currentUser?.name}</span>
              <span className="text-[#6C757D]">({currentUser?.role})</span>
            </motion.button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-[#DEE2E6] py-1 overflow-hidden"
                >
                  <motion.button
                    whileHover={{ backgroundColor: '#F8F9FA', x: 5 }}
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-[#DC3545] flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};
