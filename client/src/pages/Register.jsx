import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import { useAuth } from '../context/AuthContext';
import ParticleBackground from '../components/ParticleBackground';

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');
  const [strength, setStrength] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === 'password') {
      let s = 0;
      if (value.length >= 6)  s++;
      if (value.length >= 10) s++;
      if (/[A-Z]/.test(value)) s++;
      if (/[0-9]/.test(value)) s++;
      if (/[^A-Za-z0-9]/.test(value)) s++;
      setStrength(s);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];

  const fields = [
    { name: 'name',     label: 'Full Name',  type: 'text',     icon: '👤', placeholder: 'John Doe' },
    { name: 'email',    label: 'Email',       type: 'email',    icon: '📧', placeholder: 'you@example.com' },
    { name: 'password', label: 'Password',    type: 'password', icon: '🔒', placeholder: 'Min. 6 characters' },
  ];

  return (
    <div className="min-h-screen bg-animated flex items-center justify-center p-4 relative overflow-hidden">
      <ParticleBackground />

      <div className="absolute top-10 right-10 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <Tilt tiltMaxAngleX={8} tiltMaxAngleY={8} glareEnable glareMaxOpacity={0.1} glareColor="#8b5cf6" scale={1.02}>
          <div className="glass rounded-3xl p-8 shadow-2xl">

            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mb-8">
              <motion.div
                animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-5xl mb-4 inline-block"
              >🚀</motion.div>
              <h1 className="text-3xl font-bold text-white mb-1">
                Create <span className="text-gradient">Account</span>
              </h1>
              <p className="text-white/50 text-sm">Start managing tasks intelligently</p>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {fields.map((field, i) => (
                <motion.div
                  key={field.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                >
                  <label className="block text-sm font-medium text-white/70 mb-2">{field.label}</label>
                  <div className={`relative transition-all duration-300 ${focused === field.name ? 'glow-indigo rounded-xl' : ''}`}>
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">{field.icon}</span>
                    <input
                      type={field.type}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      onFocus={() => setFocused(field.name)}
                      onBlur={() => setFocused('')}
                      required
                      placeholder={field.placeholder}
                      className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder-white/30 input-glow transition-all text-sm"
                    />
                  </div>
                  {/* Password strength bar */}
                  {field.name === 'password' && form.password && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map((s) => (
                          <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-300 ${s <= strength ? strengthColors[strength] : 'bg-white/10'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-white/40 mt-1">{strengthLabels[strength]}</p>
                    </motion.div>
                  )}
                </motion.div>
              ))}

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-3d w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-50 relative overflow-hidden group mt-2"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative">
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block">⚙️</motion.span>
                        Creating account...
                      </span>
                    ) : '✨ Create Account'}
                  </span>
                </button>
              </motion.div>
            </form>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="text-center text-sm text-white/40 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition">Sign in →</Link>
            </motion.p>
          </div>
        </Tilt>
      </motion.div>
    </div>
  );
}
