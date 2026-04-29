import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function Navbar({ taskCount = 0 }) {
  const { user, logout }                  = useAuth();
  const { socket, connected }             = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown]   = useState(false);
  const [scrolled, setScrolled]           = useState(false);
  const dropdownRef                       = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('notificationCreated', (n) => {
      setNotifications((prev) => [n, ...prev]);
      toast.info(`🔔 ${n.message}`, { autoClose: 5000 });
    });
    return () => socket.off('notificationCreated');
  }, [socket]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchNotifications = async () => {
    try { const { data } = await api.get('/notifications'); setNotifications(data.data); } catch (_) {}
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    } catch (_) {}
  };

  const markAllRead = async () => {
    try { await api.put('/notifications/read-all'); setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))); } catch (_) {}
  };

  const clearAll = async () => {
    try { await api.delete('/notifications/clear'); setNotifications([]); setShowDropdown(false); } catch (_) {}
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const typeIcon = { deadline: '⏰', priority: '🔥', behavior: '📊' };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className={`sticky top-0 z-50 px-6 py-3 flex items-center justify-between transition-all duration-300 ${
        scrolled ? 'glass shadow-2xl border-b border-white/10' : 'bg-transparent'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="text-2xl"
          style={{ display: 'inline-block' }}
        >✅</motion.div>
        <div>
          <span className="font-bold text-white text-lg leading-none">Smart Task</span>
          <span className="text-gradient font-bold text-lg leading-none ml-1">Manager</span>
        </div>
        {/* Live indicator */}
        <div className="flex items-center gap-1.5 ml-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'} relative`}>
            {connected && <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75" />}
          </div>
          <span className="text-xs text-white/40">{connected ? 'Live' : 'Offline'}</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Task count badge */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="hidden sm:flex items-center gap-2 glass px-3 py-1.5 rounded-full"
        >
          <span className="text-sm">📋</span>
          <span className="text-white/70 text-xs font-medium">{taskCount} tasks</span>
        </motion.div>

        {/* Notification Bell */}
        <div className="relative" ref={dropdownRef}>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowDropdown(!showDropdown)}
            className="relative p-2.5 glass rounded-xl hover:bg-white/10 transition"
          >
            <motion.span
              animate={unreadCount > 0 ? { rotate: [0, -15, 15, -10, 10, 0] } : {}}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
              className="text-xl block"
            >🔔</motion.span>
            <AnimatePresence>
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-lg"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Dropdown */}
          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-80 glass-light rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <span className="font-semibold text-white text-sm">Notifications</span>
                  <div className="flex gap-3">
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-indigo-400 hover:text-indigo-300 transition">Mark all read</button>
                    )}
                    {notifications.length > 0 && (
                      <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-300 transition">Clear</button>
                    )}
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-3xl mb-2">🔕</div>
                      <p className="text-white/30 text-sm">All caught up!</p>
                    </div>
                  ) : (
                    notifications.map((n, i) => (
                      <motion.div
                        key={n._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => markAsRead(n._id)}
                        className={`px-4 py-3 border-b border-white/5 cursor-pointer hover:bg-white/5 transition ${!n.read ? 'bg-indigo-500/10' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-base mt-0.5">{typeIcon[n.type] || '🔔'}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white/80 leading-snug">{n.message}</p>
                            <p className="text-xs text-white/30 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                          </div>
                          {!n.read && <div className="w-2 h-2 bg-indigo-400 rounded-full mt-1.5 flex-shrink-0" />}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User avatar */}
        <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2 glass px-3 py-1.5 rounded-xl">
          <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm text-white/70 hidden sm:block font-medium">{user?.name}</span>
        </motion.div>

        {/* Logout */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={logout}
          className="btn-3d bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium px-4 py-2 rounded-xl transition border border-red-500/20"
        >
          Logout
        </motion.button>
      </div>
    </motion.nav>
  );
}
