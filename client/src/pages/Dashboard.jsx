import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import Navbar from '../components/Navbar';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';
import StatsChart from '../components/StatsChart';
import ParticleBackground from '../components/ParticleBackground';

const PRIORITY_GROUPS = [
  { level: 'HIGH',   label: '🔴 High Priority',   color: 'text-red-400',    border: 'border-red-500/30',    glow: 'glow-red'    },
  { level: 'MEDIUM', label: '🟡 Medium Priority',  color: 'text-yellow-400', border: 'border-yellow-500/30', glow: 'glow-yellow' },
  { level: 'LOW',    label: '🟢 Low Priority',     color: 'text-green-400',  border: 'border-green-500/30',  glow: 'glow-green'  },
];

// 3D stat card component
function StatCard({ icon, label, value, color, delay = 0 }) {
  return (
    <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10} glareEnable glareMaxOpacity={0.08} scale={1.03}>
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: -20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.5, delay }}
        className="glass rounded-2xl p-4 border border-white/10 text-center relative overflow-hidden group"
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
        <div className="relative z-10">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay }}
            className="text-2xl mb-1"
          >{icon}</motion.div>
          <motion.p
            key={value}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-white"
          >{value}</motion.p>
          <p className="text-xs text-white/50 mt-0.5">{label}</p>
        </div>
      </motion.div>
    </Tilt>
  );
}

export default function Dashboard() {
  const { socket }              = useSocket();
  const [tasks, setTasks]       = useState([]);
  const [editTask, setEditTask] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('ALL');
  const [search, setSearch]     = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.data);
    } catch (_) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Real-time socket events
  useEffect(() => {
    if (!socket) return;
    socket.on('taskCreated', (task) => setTasks((prev) => [task, ...prev]));
    socket.on('taskUpdated', (updated) => setTasks((prev) => prev.map((t) => t._id === updated._id ? updated : t)));
    socket.on('taskDeleted', ({ _id }) => setTasks((prev) => prev.filter((t) => t._id !== _id)));
    return () => { socket.off('taskCreated'); socket.off('taskUpdated'); socket.off('taskDeleted'); };
  }, [socket]);

  const handleCreate = async (form) => {
    try { await api.post('/tasks', form); toast.success('Task created ✅'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to create task'); }
  };

  const handleUpdate = async (form) => {
    try { await api.put(`/tasks/${editTask._id}`, form); toast.success('Task updated ✅'); setEditTask(null); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to update task'); }
  };

  const handleToggle = async (id, completed) => {
    try { await api.put(`/tasks/${id}`, { completed }); toast.success(completed ? '🎉 Task completed!' : 'Task reopened'); }
    catch (_) { toast.error('Failed to update task'); }
  };

  const handleDelete = async (id) => {
    try { await api.delete(`/tasks/${id}`); toast.success('Task deleted'); }
    catch (_) { toast.error('Failed to delete task'); }
  };

  // Filter + search
  const filtered = tasks.filter((t) => {
    const matchFilter = filter === 'ALL' || (filter === 'PENDING' && !t.completed) || (filter === 'COMPLETED' && t.completed);
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const grouped = {
    HIGH:   filtered.filter((t) => t.priorityLevel === 'HIGH'),
    MEDIUM: filtered.filter((t) => t.priorityLevel === 'MEDIUM'),
    LOW:    filtered.filter((t) => t.priorityLevel === 'LOW'),
  };

  const stats = [
    { icon: '📋', label: 'Total Tasks',  value: tasks.length,                                    color: 'from-indigo-500/20 to-transparent', delay: 0    },
    { icon: '🔴', label: 'High Priority', value: tasks.filter((t) => t.priorityLevel === 'HIGH' && !t.completed).length, color: 'from-red-500/20 to-transparent',    delay: 0.1  },
    { icon: '✅', label: 'Completed',    value: tasks.filter((t) => t.completed).length,          color: 'from-green-500/20 to-transparent',  delay: 0.2  },
    { icon: '⏰', label: 'Due Today',    value: tasks.filter((t) => { const h = (new Date(t.deadline) - new Date()) / 3600000; return h >= 0 && h < 24 && !t.completed; }).length, color: 'from-orange-500/20 to-transparent', delay: 0.3 },
  ];

  return (
    <div className="min-h-screen bg-animated relative">
      <ParticleBackground />

      {/* Ambient glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <Navbar taskCount={tasks.length} />

        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

          {/* ── 3D Stats Row ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Left: Form + Chart ───────────────────────────────────── */}
            <div className="space-y-5">
              <TaskForm
                onSubmit={editTask ? handleUpdate : handleCreate}
                editTask={editTask}
                onCancel={() => setEditTask(null)}
              />
              <StatsChart tasks={tasks} />
            </div>

            {/* ── Right: Task Board ────────────────────────────────────── */}
            <div className="lg:col-span-2 space-y-5">

              {/* Search + Filter bar */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row gap-3"
              >
                {/* Search */}
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tasks..."
                    className="w-full bg-white/5 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-white/25 input-glow transition-all text-sm"
                  />
                </div>

                {/* Filter tabs */}
                <div className="flex gap-1 glass rounded-xl p-1 border border-white/10">
                  {['ALL', 'PENDING', 'COMPLETED'].map((f) => (
                    <motion.button
                      key={f}
                      onClick={() => setFilter(f)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        filter === f
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                          : 'text-white/50 hover:text-white/80'
                      }`}
                    >
                      {f}
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Task groups */}
              {loading ? (
                <div className="space-y-3">
                  {[1,2,3].map((i) => (
                    <div key={i} className="glass rounded-2xl p-4 border border-white/10 shimmer h-20" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-20"
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-6xl mb-4"
                  >📭</motion.div>
                  <p className="text-white/40 text-lg font-medium">No tasks found</p>
                  <p className="text-white/25 text-sm mt-1">Create a task to get started!</p>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {PRIORITY_GROUPS.map(({ level, label, color }) =>
                    grouped[level].length > 0 ? (
                      <motion.div
                        key={level}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        layout
                      >
                        {/* Group header */}
                        <div className="flex items-center gap-3 mb-3">
                          <h2 className={`font-bold ${color} text-sm`}>{label}</h2>
                          <motion.span
                            key={grouped[level].length}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="bg-white/10 text-white/60 text-xs px-2 py-0.5 rounded-full font-medium border border-white/10"
                          >
                            {grouped[level].length}
                          </motion.span>
                          <div className="flex-1 h-px bg-white/5" />
                        </div>

                        <div className="space-y-3 mb-6">
                          <AnimatePresence mode="popLayout">
                            {grouped[level].map((task, i) => (
                              <TaskCard
                                key={task._id}
                                task={task}
                                index={i}
                                onToggle={handleToggle}
                                onEdit={setEditTask}
                                onDelete={handleDelete}
                              />
                            ))}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    ) : null
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
