import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvailableDonations, getReceiverRequests } from '../services/api';
import { getAvailableQuantity } from '../services/requestStatusHelper';
import FoodCard from '../components/FoodCard';
import EmptyState from '../components/EmptyState';
import RequestFoodModal from '../components/RequestFoodModal';
import LoadingAnimation from '../components/LoadingAnimation';

export default function AvailableFood() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successBanner, setSuccessBanner] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedDonation, setSelectedDonation] = useState(null);

  const loadAvailable = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [availRes, reqRes] = await Promise.all([
        getAvailableDonations(),
        user?.id ? getReceiverRequests(user.id) : Promise.resolve({ data: [] })
      ]);
      const raw = Array.isArray(availRes.data) ? availRes.data : [];
      // Safeguard: never display expired or non-available donations as requestable
      const nowMs = Date.now();
      const activeOnly = raw.filter(
        (d) =>
          d.status === 'Available' &&
          getAvailableQuantity(d) > 0 &&
          (!d.expiryDate || new Date(d.expiryDate).getTime() > nowMs)
      );
      setDonations(activeOnly);
      setMyRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load available food.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadAvailable();
  }, [loadAvailable]);

  const categories = [
    'All',
    ...Array.from(new Set(donations.map((d) => d.category).filter(Boolean)))
  ];

  const filtered = donations.filter((item) => {
    const matchesSearch =
      item.foodName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.pickupLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.donor?.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.donor?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="page-header-bar">
        <div>
          <span className="eyebrow">Fresh Surplus Discovery</span>
          <h1 style={{ marginTop: '0.2rem' }}>Available Food Donations</h1>
          <p>
            Browse live, non-expired meals and produce shared by verified local donors.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successBanner && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Search & Category Discovery Pills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginBottom: '1.75rem' }}>
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by food name, pickup location, or donor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {categories.length > 1 && (
          <div className="category-pill-grid">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-select-pill ${
                  categoryFilter === cat ? 'active' : ''
                }`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat === 'All' ? `All Categories (${donations.length})` : cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <LoadingAnimation text="Loading fresh food listings..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration="basket"
          title={
            donations.length === 0
              ? 'No Available Food Donations'
              : 'No Matching Food Found'
          }
          description={
            donations.length === 0
              ? 'There are currently no active non-expired donations. Please check back soon.'
              : 'Try clearing your search or picking a different food category.'
          }
        />
      ) : (
        <div className="food-grid">
          {filtered.map((donation, idx) => (
            <FoodCard
              key={donation._id}
              donation={donation}
              mode="receiver"
              receiverRequests={myRequests}
              index={idx}
              onRequest={setSelectedDonation}
            />
          ))}
        </div>
      )}

      <RequestFoodModal
        donation={selectedDonation}
        onClose={() => setSelectedDonation(null)}
        onSuccess={(msg, createdRequest) => {
          setSuccessBanner(msg);
          if (createdRequest) {
            setMyRequests((prev) => [createdRequest, ...prev]);
          }
          loadAvailable();
        }}
      />
    </motion.div>
  );
}
