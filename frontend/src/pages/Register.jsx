import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UserPlus,
  Building2,
  HandHeart,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import InputField from '../components/InputField';
import Button from '../components/Button';
import FoodImage from '../components/FoodImage';
import { registerUser } from '../services/api';
import { PAGE_VISUALS } from '../assets/foodImages';
import {
  FloatingProduceLayer,
  WarmMealIllustration
} from '../components/FoodIllustrations';

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'donor',
    organizationName: '',
    address: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required.';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required.';
    }
    if (formData.role === 'receiver' && !formData.organizationName.trim()) {
      newErrors.organizationName = 'Organization name is required for receivers.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim(),
        role: formData.role,
        organizationName: formData.organizationName.trim(),
        address: formData.address.trim()
      };

      const res = await registerUser(payload);
      setFormData({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'donor',
        organizationName: '',
        address: ''
      });
      setSuccessMsg(
        res.data?.message || 'Registration successful! Redirecting to login...'
      );
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1200);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 429
          ? 'Too many attempts. Please wait 5 minutes and try again.'
          : 'Could not register account. Please check your details.');
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="auth-page">
        <motion.div
          className="auth-visual-panel register-theme"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
        >
          <FloatingProduceLayer />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <span className="badge badge-available" style={{ marginBottom: '1rem' }}>
              Responsible Food Sharing
            </span>
            <h2 style={{ fontSize: '2.35rem', marginBottom: '0.85rem' }}>
              Every Meal Shared Nourishes a Community
            </h2>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: 460 }}>
              Create your account as a food donor or receiving organization to start
              coordinating safe, zero-waste food deliveries.
            </p>
          </div>

          <div className="auth-arch-photo" style={{ position: 'relative', zIndex: 2 }}>
            <FoodImage
              src={PAGE_VISUALS.registerHero}
              foodName="Join HarvestBridge"
              category="Fresh Food Network"
              alt="Fresh artisan bread and surplus food ready to share"
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              position: 'relative',
              zIndex: 2
            }}
          >
            <WarmMealIllustration size={74} />
            <div>
              <strong style={{ display: 'block', fontSize: '1rem' }}>
                Role-Separated Experience
              </strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                Donors manage listings & tracking; Receivers browse & request food.
              </span>
            </div>
          </div>
        </motion.div>

        <div className="auth-form-panel">
          <motion.div
            className="card auth-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="eyebrow">Create Account</span>
            <h1
              style={{
                fontSize: '2rem',
                margin: '0.3rem 0 0.35rem'
              }}
            >
              Join HarvestBridge
            </h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.4rem' }}>
              Select your role and complete your profile below.
            </p>

            {serverError && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{serverError}</span>
              </div>
            )}

            {successMsg && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" noValidate>
              <div className="form-group">
                <label className="form-label">Select Your Role</label>
                <div className="role-toggle-grid">
                  <button
                    type="button"
                    className={`role-toggle-btn ${formData.role === 'donor' ? 'active' : ''}`}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role: 'donor' }))
                    }
                  >
                    <HandHeart size={20} color="#E84E3B" />
                    <strong>Food Donor</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      Share surplus food
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`role-toggle-btn ${
                      formData.role === 'receiver' ? 'active' : ''
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role: 'receiver' }))
                    }
                  >
                    <Building2 size={20} color="#1F5439" />
                    <strong>Food Receiver</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      Request & receive food
                    </span>
                  </button>
                </div>
              </div>

              <div className="form-row-2">
                <InputField
                  id="reg-name"
                  name="name"
                  label="Full Name"
                  placeholder="e.g. Aarav Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  error={errors.name}
                  autoComplete="name"
                />
                <InputField
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  label="Phone Number"
                  placeholder="e.g. +91 9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  autoComplete="tel"
                />
              </div>

              <InputField
                id="reg-email"
                name="email"
                type="email"
                label="Email Address"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                autoComplete="email"
              />

              <InputField
                id="reg-password"
                name="password"
                type="password"
                label="Password"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                autoComplete="new-password"
              />

              <InputField
                id="reg-org"
                name="organizationName"
                label="Organization Name"
                labelHint={
                  formData.role === 'receiver' ? '(Required for Receiver)' : '(Optional)'
                }
                placeholder={
                  formData.role === 'receiver'
                    ? 'e.g. Hope Community Shelter'
                    : 'e.g. Green Leaf Bistro (optional)'
                }
                value={formData.organizationName}
                onChange={handleChange}
                error={errors.organizationName}
                autoComplete="organization"
              />

              <InputField
                id="reg-address"
                name="address"
                label="Address"
                placeholder="Street, area, city"
                value={formData.address}
                onChange={handleChange}
                error={errors.address}
                autoComplete="street-address"
              />

              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                <UserPlus size={18} />
                {submitting ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <p
              style={{
                textAlign: 'center',
                marginTop: '1.35rem',
                marginBottom: 0,
                color: 'var(--color-text-muted)',
                fontSize: '0.92rem'
              }}
            >
              Already have an account?{' '}
              <Link
                to="/login"
                style={{ color: 'var(--color-accent-dark)', fontWeight: 700 }}
              >
                Sign in here
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
