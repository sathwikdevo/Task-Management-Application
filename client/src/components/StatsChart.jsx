import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { motion } from 'framer-motion';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function StatsChart({ tasks }) {
  const completed = tasks.filter((t) => t.completed).length;
  const pending   = tasks.filter((t) => !t.completed).length;
  const high      = tasks.filter((t) => t.priorityLevel === 'HIGH' && !t.completed).length;
  const medium    = tasks.filter((t) => t.priorityLevel === 'MEDIUM' && !t.completed).length;
  const low       = tasks.filter((t) => t.priorityLevel === 'LOW' && !t.completed).length;
  const total     = tasks.length;
  const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;

  const data = {
    labels: ['Completed', 'High', 'Medium', 'Low'],
    datasets: [{
      data: [completed, high, medium, low],
      backgroundColor: ['rgba(99,102,241,0.8)', 'rgba(239,68,68,0.8)', 'rgba(234,179,8,0.8)', 'rgba(34,197,94,0.8)'],
      borderColor:     ['rgba(99,102,241,1)',   'rgba(239,68,68,1)',   'rgba(234,179,8,1)',   'rgba(34,197,94,1)'],
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: 'rgba(255,255,255,0.6)', font: { size: 11 }, padding: 12, boxWidth: 12 },
      },
      tooltip: {
        backgroundColor: 'rgba(15,15,26,0.9)',
        titleColor: '#fff',
        bodyColor: 'rgba(255,255,255,0.7)',
        borderColor: 'rgba(99,102,241,0.3)',
        borderWidth: 1,
      },
    },
    cutout: '72%',
  };

  const stats = [
    { label: 'Total',     value: total,     color: 'text-white',        bg: 'bg-white/10'        },
    { label: 'Done',      value: completed, color: 'text-indigo-400',   bg: 'bg-indigo-500/10'   },
    { label: 'Pending',   value: pending,   color: 'text-yellow-400',   bg: 'bg-yellow-500/10'   },
    { label: 'Urgent',    value: high,      color: 'text-red-400',      bg: 'bg-red-500/10'      },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass rounded-2xl p-6 border border-white/10"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">📊</span>
        <h3 className="font-bold text-white text-base">Task Analytics</h3>
      </div>

      {/* Doughnut chart */}
      <div className="relative h-44">
        <Doughnut data={data} options={options} />
        {/* Center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <motion.span
            key={pct}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-3xl font-bold text-gradient"
          >{pct}%</motion.span>
          <span className="text-xs text-white/40">Complete</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className={`${s.bg} rounded-xl p-3 text-center border border-white/5`}
          >
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-white/40 mb-1.5">
          <span>Progress</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
}
