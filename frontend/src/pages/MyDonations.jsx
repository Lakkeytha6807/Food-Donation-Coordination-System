import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusCircle,
  Search,
  AlertCircle,
  CheckCircle2,
  X,
  Save
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getDonorDonations,
  editFoodDonation,
  deleteFoodDonation
} from '../services/api';
import { FOOD_CATEGORIES } from '../assets/foodImages';
import FoodCard from '../components/FoodCard';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import InputField from '../components/InputField';
import Button from '../components/Button';
import LoadingAnimation from '../components/LoadingAnimation';

export default function MyDonations() {
  const { user } = useAuth();
  const location = useLocation();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({
    foodName: '',
    category: '',
    quantity: '',
    unit: 'plates',
    expiryDate: '',
    pickupLocation: '',
    status: 'Available'
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const [deletingItem, setDeletingItem] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const toLocalDateTimeInput = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const openEditModal = (donation) => {
    setEditError('');
    setEditingItem(donation);
    setEditForm({
      foodName: donation.foodName || '',
      category: donation.category || 'Cooked Meals',
      quantity: donation.originalQuantity ?? donation.quantity ?? 1,
      unit: donation.unit || 'plates',
      expiryDate: toLocalDateTimeInput(donation.expiryDate),
      pickupLocation: donation.pickupLocation || '',
      status: donation.status || 'Available'
    });
  };

  const fetchDonations = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await getDonorDonations(user.id);
      const list = Array.isArray(res.data) ? res.data : [];
      setDonations(list);

      if (location.state?.editId) {
        const target = list.find((d) => d._id === location.state.editId);
        if (target) openEditModal(target);
      } else if (location.state?.deleteId) {
        const target = list.find((d) => d._id === location.state.deleteId);
        if (target) setDeletingItem(target);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your donations.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, location.state]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setEditError('');
    setError('');
    setFeedback('');

    const qty = Number(editForm.quantity);
    if (!editForm.foodName.trim()) {
      setEditError('Food name is required.');
      return;
    }
    if (!editForm.quantity || Number.isNaN(qty) || qty < 1) {
      setEditError('Quantity must be at least 1.');
      return;
    }
    if (!editForm.expiryDate) {
      setEditError('Expiry date and time are required.');
      return;
    }
    if (!editForm.pickupLocation.trim()) {
      setEditError('Pickup location is required.');
      return;
    }

    setSavingEdit(true);
    try {
      const payload = {
        foodName: editForm.foodName.trim(),
        category: editForm.category,
        quantity: qty,
        unit: editForm.unit,
        expiryDate: new Date(editForm.expiryDate).toISOString(),
        pickupLocation: editForm.pickupLocation.trim(),
        status: editForm.status
      };
      const res = await editFoodDonation(editingItem._id, payload);
      const updated = res.data?.data;
      setDonations((prev) =>
        prev.map((item) =>
          item._id === editingItem._id ? updated || { ...item, ...payload } : item
        )
      );
      setFeedback('Donation updated successfully.');
      setEditingItem(null);
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update donation.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeletingLoading(true);
    setError('');
    setFeedback('');

    try {
      const res = await deleteFoodDonation(deletingItem._id);
      setDonations((prev) => prev.filter((item) => item._id !== deletingItem._id));
      setFeedback(res.data?.message || 'Donation deleted successfully.');
      setDeletingItem(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete donation.');
    } finally {
      setDeletingLoading(false);
    }
  };

  const filteredDonations = donations.filter((item) => {
    const matchesSearch =
      item.foodName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.pickupLocation?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="page-header-bar">
        <div>
          <h1>My Food Donations</h1>
          <p>View, edit, or remove your surplus food listings.</p>
        </div>
        <Link to="/donor/add-food" className="btn btn-primary">
          <PlusCircle size={18} />
          Add New Food
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="toolbar-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by food name, category, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 170 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Requested">Requested</option>
          <option value="Approved">Approved</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <LoadingAnimation text="Fetching your donations..." />
      ) : filteredDonations.length === 0 ? (
        <EmptyState
          illustration="basket"
          title={
            donations.length === 0
              ? 'No Donations Listed Yet'
              : 'No Matching Donations Found'
          }
          description={
            donations.length === 0
              ? 'You have not posted any food donations yet. Click below to share your first listing.'
              : 'Try adjusting your search keyword or status filter.'
          }
          actionLabel={donations.length === 0 ? 'Add Food Donation' : undefined}
          actionTo={donations.length === 0 ? '/donor/add-food' : undefined}
          actionIcon={PlusCircle}
        />
      ) : (
        <div className="food-grid">
          {filteredDonations.map((donation, idx) => (
            <FoodCard
              key={donation._id}
              donation={donation}
              mode="donor"
              index={idx}
              onEdit={openEditModal}
              onDelete={setDeletingItem}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editingItem && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingItem(null)}
          >
            <motion.div
              className="modal-card"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2 style={{ margin: 0, fontSize: '1.45rem', color: 'var(--color-primary)' }}>
                  Edit Food Donation
                </h2>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setEditingItem(null)}
                  aria-label="Close edit modal"
                >
                  <X size={18} />
                </button>
              </div>

              {editError && (
                <div className="alert alert-error">
                  <AlertCircle size={18} />
                  <span>{editError}</span>
                </div>
              )}

              <form onSubmit={handleSaveEdit} noValidate>
                <InputField
                  label="Food Name"
                  name="foodName"
                  required
                  value={editForm.foodName}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, foodName: e.target.value }))
                  }
                />

                <div className="form-row-2">
                  <InputField
                    label="Category"
                    name="category"
                    type="select"
                    value={editForm.category}
                    options={FOOD_CATEGORIES}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                  />
                  <InputField
                    label="Status"
                    name="status"
                    type="select"
                    value={editForm.status}
                    options={['Available', 'Requested', 'Approved', 'Completed']}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                  />
                </div>

                <div className="form-row-2">
                  <InputField
                    label="Total Donated Quantity"
                    name="quantity"
                    type="number"
                    min={Math.max(1, (editingItem?.deliveredQuantity || 0) + (editingItem?.reservedQuantity || 0))}
                    required
                    value={editForm.quantity}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, quantity: e.target.value }))
                    }
                  />
                  <InputField
                    label="Unit"
                    name="unit"
                    type="select"
                    value={editForm.unit}
                    options={['kg', 'packets', 'plates']}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, unit: e.target.value }))
                    }
                  />
                </div>

                {(editingItem?.deliveredQuantity > 0 || editingItem?.reservedQuantity > 0) && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: '-0.35rem', marginBottom: '0.9rem' }}>
                    Already delivered: <strong>{editingItem.deliveredQuantity || 0} {editingItem.unit}</strong> &bull; Reserved by active requests: <strong>{editingItem.reservedQuantity || 0} {editingItem.unit}</strong>
                  </p>
                )}

                <InputField
                  label="Expiry Date & Time"
                  name="expiryDate"
                  type="datetime-local"
                  required
                  value={editForm.expiryDate}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, expiryDate: e.target.value }))
                  }
                />

                <InputField
                  label="Pickup Location"
                  name="pickupLocation"
                  required
                  value={editForm.pickupLocation}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, pickupLocation: e.target.value }))
                  }
                />

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingItem(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={savingEdit}
                  >
                    <Save size={16} />
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        title="Delete Food Donation?"
        message={`Are you sure you want to permanently remove "${deletingItem?.foodName}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        loading={deletingLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingItem(null)}
      />
    </motion.div>
  );
}
