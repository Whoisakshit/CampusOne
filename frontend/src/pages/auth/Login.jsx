import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  MapPin,
  Phone,
  Globe,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import { loginApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import Loader from '../../components/common/Loader';
import EventSlider from '../../components/common/EventSlider';
import { UNIVERSITY } from '../../utils/university';

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('expired')) {
      setError('Your session has expired. Please sign in again.');
      toast.error('Session expired', { id: 'session-expired' });
    }
  }, [searchParams]);

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!identifier.trim() || !password) {
      setError('Please enter your University ID or email address and password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const data = await loginApi({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });

      setAuth(
          {
            id: data.userId,
            name: data.name,
            role: data.role,
            identifier: data.identifier,
            profileImage: data.profileImage,
            mustChangePassword: data.mustChangePassword,
          },
          data.token
      );

      toast.success(`Welcome back, ${data.name}!`);
      navigate('/');
    } catch (requestError) {
      let message = requestError.response?.data?.message;

      if (requestError.response?.status === 401) {
        message = identifier.includes('@')
            ? 'Invalid email or password'
            : 'Invalid id or password';
      }

      if (!message) {
        message = 'The University ID/email address or password is incorrect.';
      }

      setError(message);
      toast.error(message, { id: 'login-error' });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#B0122B] focus:bg-white focus:ring-4 focus:ring-[#B0122B]/10';

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-100">
      {/* Campus background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${UNIVERSITY.background}')` }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-white/85 via-white/60 to-white/80" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6">
        {/* Top brand bar */}
        <header className="mb-6 flex items-center gap-3">
          <img src={UNIVERSITY.logo} alt={`${UNIVERSITY.name} logo`} className="h-12 w-12 object-contain drop-shadow" />
          <div>
            <h1 className="text-base font-extrabold leading-tight tracking-tight text-[#0B2F6B] sm:text-lg">
              {UNIVERSITY.name}
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B0122B]">
              {UNIVERSITY.campus}
            </p>
          </div>
        </header>

        <div className="grid flex-1 items-start gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
          {/* Login card (first on mobile, right on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: 1,
              y: 0,
              ...(error ? { x: [0, -6, 6, -4, 4, 0] } : {}),
            }}
            transition={{ duration: error ? 0.35 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 mx-auto w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl shadow-black/15 sm:p-8 lg:order-2"
          >
            <h2 className="text-2xl font-black tracking-tight text-slate-900">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Sign in to continue to your academic dashboard.</p>

            <form onSubmit={handleLogin} noValidate className="mt-6 space-y-5">
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                  >
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="identifier" className="mb-2 block text-xs font-bold text-slate-700">
                  University ID or Email Address
                </label>
                <div className="group relative">
                  <User
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#B0122B]"
                  />
                  <input
                    id="identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(event) => {
                      setIdentifier(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter ID or email address"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-bold text-[#B0122B] transition hover:text-[#7f0d1f]"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="group relative">
                  <Lock
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#B0122B]"
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#B0122B]/30"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <label className="flex w-fit cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#B0122B] focus:ring-[#B0122B]"
                />
                Remember me on this device
              </label>

              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={isLoading ? {} : { scale: 1.015 }}
                whileTap={isLoading ? {} : { scale: 0.985 }}
                className="flex w-full items-center justify-center rounded-2xl bg-[#C41E3A] py-4 text-base font-extrabold text-white shadow-lg shadow-red-700/30 transition hover:bg-[#a8172f] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? <Loader size="sm" color="white" /> : 'Login'}
              </motion.button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-700">
              New Student?{' '}
              <Link to="/register" className="font-extrabold text-[#C41E3A] hover:underline">
                Create Account
              </Link>
            </p>
          </motion.div>

          {/* Welcome + events (second on mobile, left on desktop) */}
          <section className="order-2 w-full lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="text-center lg:text-left">
                <h2 className="text-4xl font-black leading-tight tracking-tight text-[#0B2F6B] sm:text-5xl">
                  Welcome to
                  <span className="block">{UNIVERSITY.portalName}</span>
                </h2>
                <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600 lg:mx-0">
                  Access your academic records, library, and campus updates in one place.
                </p>
              </div>

              <div className="mx-auto mt-8 max-w-xl lg:mx-0">
                <EventSlider />
              </div>
            </motion.div>
          </section>
        </div>

        {/* Contact strip */}
        <footer className="mt-10 rounded-2xl bg-white/80 p-4 text-xs text-slate-600 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <span className="inline-flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0 text-[#B0122B]" />
              {UNIVERSITY.fullName}, {UNIVERSITY.address}
            </span>
            <span className="inline-flex items-center gap-2">
              <Phone size={14} className="text-[#B0122B]" />
              {UNIVERSITY.phone}
            </span>
            <a
              href={UNIVERSITY.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-[#0B2F6B] hover:underline"
            >
              <Globe size={14} className="text-[#B0122B]" />
              {UNIVERSITY.websiteLabel}
            </a>
          </div>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            © {new Date().getFullYear()} · {UNIVERSITY.name}, {UNIVERSITY.campus}
          </p>
        </footer>
      </div>
    </main>
  );
};

export default Login;
