import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const importanceConfig = {
  1: { label: 'Very Low',  emoji: '😴', color: 'text-gray-400'  },
  2: { label: 'Low',       emoji: '🙂', color: 'text-blue-400'  },
  3: { label: 'Medium',    emoji: '😐', color: 'text-yellow-400' },
  4: { label: 'High',      emoji: '😤', color: 'text-orange-400' },
  5: { label: 'Critical',  emoji: '🔥', color: 'text-red-400'   },
};

export default function TaskForm({ onSubmit, editTask, onCancel }) {
  const [form, setForm]       = useState({ title: '', description: '', deadline: '', importance: 3 });
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');

  useEffect(() => {
    if (editTask) {
      setForm({
        title:       editTask.title,
        description: editTask.description || '',
        deadline:    editTask.deadline ? new Date(editTask.deadline).toISOString().slice(0, 16) : '',
        importance:  editTask.importance,
      });
    } else {
      setForm({ title: '', description: '', deadline: '', importance: 3 });
    }
  }, [editTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'importance' ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form);
      if (!editTask) setForm({ title: '', description: '', deadline: '', importance: 3 });
    } finally {
      setLoading(false);
    }
  };

  const imp = importanceConfig[form.importance];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass rounded-2xl p-6 border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <motion.div
          animate={editTask ? { rotate: [0, 360] } : { scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-2xl"
        >
          {editTask ? '✏️' : '➕'}
        </motion.div>
        <div>
          <h2 className="text-white font-bold text-base">{editTask ? 'Edit Task' : 'New Task'}</h2>
          <p className="text-white/40 text-xs">{editTask ? 'Update task details' : 'Add a task to your board'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-1.5">Task Title *</label>
          <div className={`relative transition-all duration-300 ${focused === 'title' ? 'glow-indigo rounded-xl' : ''}`}>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              onFocus={() => setFocused('title')}
              onBlur={() => setFocused('')}
              required
              placeholder="What needs to be done?"
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder-white/25 input-glow transition-all text-sm"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-1.5">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            onFocus={() => setFocused('desc')}
            onBlur={() => setFocused('')}
            rows={2}
            placeholder="Optional details..."
            className={`w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder-white/25 input-glow transition-all text-sm resize-none ${focused === 'desc' ? 'glow-indigo' : ''}`}
          />
        </div>

        {/* Deadline */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-1.5">Deadline *</label>
          <input
            type="datetime-local"
            name="deadline"
            value={form.deadline}
            onChange={handleChange}
            required
            className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white input-glow transition-all text-sm [color-scheme:dark]"
          />
        </div>

        {/* Importance Slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-white/60">Importance</label>
            <motion.span
              key={form.importance}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-xs font-bold ${imp.color} flex items-center gap-1`}
            >
              {imp.emoji} {imp.label}
            </motion.span>
          </div>

          {/* Custom slider track */}
          <div className="relative">
            <input
              type="range"
              name="importance"
              min="1"
              max="5"
              value={form.importance}
              onChange={handleChange}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #6366f1 0%, #8b5cf6 ${(form.importance - 1) * 25}%, rgba(255,255,255,0.1) ${(form.importance - 1) * 25}%, rgba(255,255,255,0.1) 100%)`,
              }}
            />
            {/* Dots */}
            <div className="flex justify-between mt-1.5">
              {[1,2,3,4,5].map((v) => (
                <motion.button
                  key={v}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, importance: v }))}
                  whileHover={{ scale: 1.3 }}
                  whileTap={{ scale: 0.9 }}
                  className={`w-4 h-4 rounded-full text-xs flex items-center justify-center transition-all ${
                    v <= form.importance ? 'bg-indigo-500 shadow-lg shadow-indigo-500/40' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-1">
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-3d flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 text-sm relative overflow-hidden group"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <span className="relative flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block">⚙️</motion.span>
                  Saving...
                </>
              ) : editTask ? '💾 Update Task' : '✨ Create Task'}
            </span>
          </motion.button>

          <AnimatePresence>
            {editTask && (
              <motion.button
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                type="button"
                onClick={onCancel}
                className="px-4 bg-white/10 hover:bg-white/15 text-white/70 font-medium rounded-xl transition text-sm border border-white/10"
              >
                Cancel
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </form>
    </motion.div>
  );
}
