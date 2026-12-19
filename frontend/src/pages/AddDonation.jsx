import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Calendar,
  Package,
  Utensils,
  Carrot,
  Croissant,
  Wheat,
  Apple,
  Milk,
  Sparkles
} from 'lucide-react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import FoodImage from '../components/FoodImage';
import StatusBadge from '../components/StatusBadge';
import { addFoodDonation } from '../services/api';
import { FOOD_CATEGORIES } from '../assets/foodImages';
import { WarmMealIllustration } from '../components/FoodIllustrations';

const CATEGORY_ICONS = {
  'Cooked Meals': Utensils,
  'Fresh Produce': Carrot,
  'Bakery & Bread': Croissant,
  'Grains & Dry Goods': Wheat,
  'Fruits & Salads': Apple,
  'Dairy & Beverages': Milk,
  'Packaged Food': Package,
  Other: Sparkles
};

export default function AddDonation() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    foodName: '',
    category: 'Cooked Meals',
    quantity: '',
    unit: 'plates',
    expiryDate: '',
    pickupLocation: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.foodName.trim()) newErrors.foodName = 'Food name is required.';
    if (!formData.category) newErrors.category = 'Category is required.';
    const qty = Number(formData.quantity);
    if (!formData.quantity || Number.isNaN(qty) || qty < 1) {
      newErrors.quantity = 'Quantity must be at least 1.';
    }
    if (!formData.unit) newErrors.unit = 'Unit is required.';
    if (!formData.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required.';
    } else if (new Date(formData.expiryDate) <= new Date()) {
      newErrors.expiryDate = 'Expiry date/time must be in the future.';
    }
    if (!formData.pickupLocation.trim()) {
      newErrors.pickupLocation = 'Pickup location is required.';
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
      // Backend automatically reads donor ID from JWT token
      const payload = {
        foodName: formData.foodName.trim(),
        category: formData.category,
        quantity: Number(formData.quantity),
        unit: formData.unit,
        expiryDate: new Date(formData.expiryDate).toISOString(),
        pickupLocation: formData.pickupLocation.trim()
      };

      const res = await addFoodDonation(payload);
      setSuccessMsg(res.data?.message || 'Food donation posted successfully!');
      setFormData({
        foodName: '',
        category: 'Cooked Meals',
        quantity: '',
        unit: 'plates',
        expiryDate: '',
        pickupLocation: ''
      });

      setTimeout(() => {
        navigate('/donor/my-donations');
      }, 1100);
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to add food donation. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="page-header-bar">
        <div>
          <span className="eyebrow">Share Surplus</span>
          <h1 style={{ marginTop: '0.2rem' }}>Add Food Donation</h1>
          <p>
            Pick a food category, enter quantity and expiry, and preview your card
            live before publishing.
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
          alignItems: 'start'
        }}
      >
        {/* Culinary Form */}
        <div className="card" style={{ padding: '2rem', borderRadius: 28 }}>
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

          <form onSubmit={handleSubmit} noValidate>
            <InputField
              id="food-name"
              name="foodName"
              label="Food Name"
              placeholder="e.g. Vegetable Biryani Trays"
              value={formData.foodName}
              onChange={handleChange}
              error={errors.foodName}
            />

            {/* Interactive Category Selection with Icons */}
            <div className="form-group">
              <label className="form-label">Food Category</label>
              <div className="category-pill-grid">
                {FOOD_CATEGORIES.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat] || Utensils;
                  const active = formData.category === cat;
                  return (
                    <motion.button
                      key={cat}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      className={`category-select-pill ${active ? 'active' : ''}`}
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, category: cat }))
                      }
                    >
                      <Icon size={15} />
                      <span>{cat}</span>
                    </motion.button>
                  );
                })}
              </div>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>

            <div className="form-row-2">
              <InputField
                id="food-qty"
                name="quantity"
                label="Quantity"
                icon={Package}
                type="number"
                min="1"
                placeholder="e.g. 25"
                value={formData.quantity}
                onChange={handleChange}
                error={errors.quantity}
              />

              <div className="form-group">
                <label className="form-label">Unit</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['kg', 'packets', 'plates'].map((u) => (
                    <button
                      key={u}
                      type="button"
                      className={`category-select-pill ${
                        formData.unit === u ? 'active' : ''
                      }`}
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => setFormData((prev) => ({ ...prev, unit: u }))}
                    >
                      {u}
                    </button>
                  ))}
                </div>
                {errors.unit && <span className="form-error">{errors.unit}</span>}
              </div>
            </div>

            <InputField
              id="food-expiry"
              name="expiryDate"
              label="Expiry Date & Time"
              icon={Calendar}
              type="datetime-local"
              min={`${todayStr}T00:00`}
              value={formData.expiryDate}
              onChange={handleChange}
              error={errors.expiryDate}
            />

            <InputField
              id="food-location"
              name="pickupLocation"
              label="Pickup Location"
              icon={MapPin}
              placeholder="e.g. 42 MG Road, Kitchen Rear Gate"
              value={formData.pickupLocation}
              onChange={handleChange}
              error={errors.pickupLocation}
            />

            <Button
              type="submit"
              variant="accent"
              loading={submitting}
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              <PlusCircle size={18} />
              {submitting ? 'Publishing Donation...' : 'Publish Food Donation'}
            </Button>
          </form>
        </div>

        {/* Live Listing Preview & Food Safety */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
          <div className="card food-card">
            <div className="food-card-media" style={{ height: 230 }}>
              <FoodImage
                category={formData.category}
                foodName={formData.foodName || formData.category}
                alt="Donation live preview"
              />
              <div className="food-card-badges">
                <span className="category-chip">{formData.category}</span>
                <StatusBadge status="Available" />
              </div>
            </div>
            <div className="food-card-body">
              <span className="eyebrow">Live Listing Preview</span>
              <h3 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--color-primary)' }}>
                {formData.foodName.trim() || 'Your Food Title Appears Here'}
              </h3>
              <div className="food-meta-list">
                <div className="food-meta-item">
                  <Package size={16} color="var(--color-primary)" />
                  <span>
                    <strong>
                      {formData.quantity || '0'} {formData.unit}
                    </strong>{' '}
                    ready for pickup
                  </span>
                </div>
                <div className="food-meta-item">
                  <MapPin size={16} color="var(--color-accent)" />
                  <span>
                    {formData.pickupLocation.trim() || 'Pickup address appears here'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              padding: '1.45rem',
              background: 'var(--color-peach-soft)',
              borderColor: 'rgba(232, 78, 59, 0.22)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
              <WarmMealIllustration size={62} />
              <div>
                <h3 style={{ margin: 0, color: 'var(--color-primary)', fontSize: '1.15rem' }}>
                  Food Safety Checklist
                </h3>
                <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  Quick guidelines before sharing
                </span>
              </div>
            </div>
            <ul
              style={{
                paddingLeft: '1.15rem',
                margin: 0,
                color: 'var(--color-text-muted)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
                fontSize: '0.9rem'
              }}
            >
              <li>Pack cooked dishes in clean, sealed food-grade containers.</li>
              <li>Set a realistic expiry time so receivers pick up while fresh.</li>
              <li>Include gate or landmark instructions for smooth handoff.</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
