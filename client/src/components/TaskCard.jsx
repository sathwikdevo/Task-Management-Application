import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Tilt from 'react-parallax-tilt';

const priorityConfig = {
  HIGH:   { gradient: 'from-red-500/20 to-red-900/10',    border: 'border-red-500/30',    badge: 'bg-red-500/20 text-red-300 border-red-500/30',    glow: 'hover:shadow-red-500/20',   icon: '🔴', label: 'HIGH'   },
  MEDIUM: { gradient: 'from-yellow-500/20 to-yellow-900/10', border: 'border-yellow-500/30', badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30', glow: 'hover:shadow-yellow-500/20', icon: '🟡', label: 'MEDIUM' },
  LOW:    { gradient: 'from-green-500/20 to-green-900/10',  border: 'border-green-500/30',  badge: 'bg-green-500/20 text-green-300 border-green-500/30',  glow: 'hover:shadow-green-500/20',  icon: '🟢', label: 'LOW'    },
};

export default function TaskCard({ task, onToggle, onEdit, onDelete, index = 0 }) {
  const [deleting, setDeleting]   = useState(false);
  const [toggling, setToggling]   = useState(false);
  const [expanded, setExpanded]   = useState(false);
  const config = priorityConfig[task.priorityLevel] || priorityConfig.LOW;

  const deadline  = new Date(task.deadline);
  const now       = new Date();
  const hoursLeft = (deadline - now) / (1000 * 60 * 60);
  const isOverdue = hoursLeft < 0;
  const isUrgent  = hoursLeft >= 0 && hoursLeft < 24;

  const formatDeadline = () => {
    if (isOverdue) return '⚠️ Overdue';
    if (isUrgent)  return `⏰ ${Math.ceil(hoursLeft)}h left`;
    const days = Math.floor(hoursLeft / 24);
    if (days < 7) return `📅 ${days}d ${Math.floor(hoursLeft % 24)}h left`;
    return deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(task._id);
  };

  const handleToggle = async () => {
    setToggling(true);
    await onToggle(task._id, !task.completed);
    setToggling(false);
  };

  // Score ring color
  const scoreColor = task.priorityScore >= 8 ? '#ef4444' : task.priorityScore >= 5 ? '#eab308' : '#22c55e';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, scale: 0.9 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      layout
    >
      <Tilt
        tiltMaxAngleX={4}
        tiltMaxAngleY={4}
        glareEnable
        glareMaxOpacity={0.05}
        glareColor={scoreColor}
        scale={1.01}
        transitionSpeed={400}
      >
        <div
          className={`relative bg-gradient-to-br ${config.gradient} border ${config.border} rounded-2xl p-4 transition-all duration-300 hover:shadow-xl ${config.glow} cursor-pointer group overflow-hidden`}
          onClick={() => setExpanded(!expanded)}
        >
          {/* Animated background shimmer on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/3 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

          {/* Completion overlay */}
          {task.completed && (
            <div className="absolute inset-0 bg-black/30 rounded-2xl flex items-center justify-center pointer-events-none">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="text-4xl"
              >✅</motion.div>
            </div>
          )}

          <div className="flex items-start gap-3">
            {/* 3D Checkbox */}
            <motion.button
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={(e) => { e.stopPropagation(); handleToggle(); }}
              disabled={toggling}
              className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                task.completed
                  ? 'bg-indigo-500 border-indigo-500 shadow-lg shadow-indigo-500/40'
                  : 'border-white/30 hover:border-indigo-400 bg-white/5'
              }`}
            >
              <AnimatePresence>
                {task.completed && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="text-white text-xs font-bold"
                  >✓</motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`font-semibold text-sm leading-snug ${task.completed ? 'line-through text-white/30' : 'text-white'}`}>
                  {task.title}
                </p>

                {/* Priority Score Ring */}
                <div className="flex-shrink-0 relative w-10 h-10">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                    <motion.circle
                      cx="18" cy="18" r="15"
                      fill="none"
                      stroke={scoreColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${(task.priorityScore / 10) * 94} 94`}
                      initial={{ strokeDasharray: '0 94' }}
                      animate={{ strokeDasharray: `${(task.priorityScore / 10) * 94} 94` }}
                      transition={{ duration: 1, delay: index * 0.05 }}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                    {task.priorityScore}
                  </span>
                </div>
              </div>

              {/* Tags row */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${config.badge}`}>
                  {config.icon} {config.label}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  isOverdue ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                  isUrgent  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                  'bg-white/10 text-white/50 border border-white/10'
                }`}>
                  {formatDeadline()}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-white/40 border border-white/10">
                  ⭐ {task.importance}/5
                </span>
              </div>

              {/* AI Suggestion */}
              <AnimatePresence>
                {task.priorityScore > 8.5 && !task.completed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 text-xs text-red-300 font-medium bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 flex items-center gap-2"
                  >
                    <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>🔥</motion.span>
                    You should complete this task now!
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Expanded description */}
              <AnimatePresence>
                {expanded && task.description && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 text-xs text-white/50 leading-relaxed"
                  >
                    {task.description}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Action buttons — appear on hover */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
            className="flex gap-2 mt-3 pt-3 border-t border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onEdit(task)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 text-xs font-medium rounded-lg border border-indigo-500/20 transition"
            >
              ✏️ Edit
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-medium rounded-lg border border-red-500/20 transition disabled:opacity-50"
            >
              {deleting ? '...' : '🗑️ Delete'}
            </motion.button>
          </motion.div>
        </div>
      </Tilt>
    </motion.div>
  );
}
