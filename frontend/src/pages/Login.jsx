import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import InputField from '../components/InputField';
import Button from '../components/Button';
import FoodImage from '../components/FoodImage';
import { loginUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PAGE_VISUALS } from '../assets/foodImages';
import {
  FloatingProduceLayer,
  HarvestBasketIllustration
} from '../components/FoodIllustrations';

export default function Login() {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const {
    isAuthenticated,
    user,
    saveLoginToken,
    sessionExpiredMessage,
    clearSessionMessage
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(
        user.role === 'donor' ? '/donor/dashboard' : '/receiver/dashboard',
        { replace: true }
      );
      return;
    }
    setEmail('');
    setPassword('');
    setErrorMsg('');
    formRef.current?.reset();
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    clearSessionMessage();

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await loginUser({ email: email.trim(), password });

      // Backend returns HTTP 200 even on "User not found" or "Invalid password" without token
      if (!res.data?.token) {
        setErrorMsg(res.data?.message || 'Login failed. Please check credentials.');
        setLoading(false);
        return;
      }

      const decoded = saveLoginToken(res.data.token);
      setEmail('');
      setPassword('');
      if (decoded.role === 'donor') {
        navigate('/donor/dashboard', { replace: true });
      } else {
        navigate('/receiver/dashboard', { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 429
          ? 'Too many login attempts. Please try again after 5 minutes.'
          : 'Unable to reach server. Please ensure the backend is running.');
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <section
        style={{
          position: 'relative',
          minHeight: 'calc(100vh - 78px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2.5rem 1.25rem',
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 18% 20%, rgba(255, 228, 206, 0.85) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(228, 243, 232, 0.85) 0%, transparent 45%), var(--color-bg)'
        }}
      >
        <FloatingProduceLayer />

        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{
            width: 'min(500px, 100%)',
            overflow: 'hidden',
            borderRadius: 30,
            boxShadow: 'var(--shadow-lg)',
            position: 'relative',
            zIndex: 2
          }}
        >
          {/* Food Photography Header Strip */}
          <div style={{ position: 'relative', height: 170, overflow: 'hidden' }}>
            <FoodImage
              src={PAGE_VISUALS.loginHero}
              foodName="Welcome Back"
              category="HarvestBridge"
              alt="Fresh produce and pantry ingredients"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(25,28,26,0.12) 0%, rgba(25,28,26,0.68) 100%)',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                padding: '1.1rem 1.5rem'
              }}
            >
              <div>
                <span
                  className="badge"
                  style={{
                    background: 'var(--color-pastel-yellow)',
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem'
                  }}
                >
                  Welcome Back
                </span>
                <h1 style={{ color: '#FFFFFF', fontSize: '1.65rem', margin: 0 }}>
                  Sign In to HarvestBridge
                </h1>
              </div>
              <HarvestBasketIllustration size={58} />
            </div>
          </div>

          <div style={{ padding: '2rem 2.2rem 2.2rem' }}>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.4rem' }}>
              Enter your registered email and password to open your Donor or Receiver
              workspace.
            </p>

            {sessionExpiredMessage && (
              <div className="alert alert-info">
                <AlertCircle size={18} />
                <span>{sessionExpiredMessage}</span>
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} autoComplete="off" noValidate>
              <InputField
                id="login-email"
                name="email"
                type="email"
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
              />

              <InputField
                id="login-password"
                name="password"
                type="password"
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                <LogIn size={18} />
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <p
              style={{
                textAlign: 'center',
                marginTop: '1.4rem',
                marginBottom: 0,
                color: 'var(--color-text-muted)',
                fontSize: '0.92rem'
              }}
            >
              New to HarvestBridge?{' '}
              <Link
                to="/register"
                style={{ color: 'var(--color-accent-dark)', fontWeight: 700 }}
              >
                Create an account
              </Link>
            </p>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
