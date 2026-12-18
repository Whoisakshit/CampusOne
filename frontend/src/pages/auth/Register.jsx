import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { registerApi } from '../../api/authApi';
import Loader from '../../components/common/Loader';
import { UNIVERSITY } from '../../utils/university';

const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#B0122B] focus:bg-white focus:ring-4 focus:ring-[#B0122B]/10';

const Field = ({ id, label, icon: Icon, ...props }) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-xs font-bold text-slate-700">
      {label}
    </label>
    <div className="group relative">
      <Icon
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#B0122B]"
      />
      <input id={id} className={inputClass} {...props} />
    </div>
  </div>
);

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please fill in all the fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await registerApi({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: 'STUDENT',
      });
      toast.success('Account created! Please sign in to complete your profile.');
      navigate('/login');
    } catch (requestError) {
      const message =
        requestError.response?.data?.message || 'Could not create the account. Please try again.';
      setError(message);
      toast.error(message, { id: 'register-error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-100">
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${UNIVERSITY.background}')` }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-white/85 via-white/60 to-white/80" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl shadow-black/15 sm:p-8"
        >
          <div className="mb-6 flex items-center gap-3">
            <img src={UNIVERSITY.logo} alt={`${UNIVERSITY.name} logo`} className="h-12 w-12 object-contain" />
            <div>
              <h1 className="text-base font-extrabold leading-tight text-[#0B2F6B]">{UNIVERSITY.name}</h1>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B0122B]">{UNIVERSITY.campus}</p>
            </div>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-slate-900">Create Account</h2>
          <p className="mt-1 text-sm text-slate-500">
            New student? Register here, then sign in to complete your profile.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Field id="name" label="Full Name" icon={User} type="text" autoComplete="name"
              value={form.name} onChange={update('name')} placeholder="Your full name" />
            <Field id="email" label="Email Address" icon={Mail} type="email" autoComplete="email"
              value={form.email} onChange={update('email')} placeholder="you@example.com" />
            <Field id="password" label="Password" icon={Lock} type="password" autoComplete="new-password"
              value={form.password} onChange={update('password')} placeholder="Create a password" />
            <Field id="confirm" label="Confirm Password" icon={Lock} type="password" autoComplete="new-password"
              value={form.confirm} onChange={update('confirm')} placeholder="Re-enter your password" />

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-2xl bg-[#C41E3A] py-4 text-base font-extrabold text-white shadow-lg shadow-red-700/30 transition hover:bg-[#a8172f] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? <Loader size="sm" color="white" /> : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-700">
            Already have an account?{' '}
            <Link to="/login" className="font-extrabold text-[#C41E3A] hover:underline">
              Login
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
};

export default Register;
