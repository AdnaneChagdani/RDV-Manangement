import React, { useState, useEffect } from 'react';
import { 
  User, 
  Truck, 
  Calendar, 
  Clock, 
  Package, 
  FileText,
  Save,
  X,
  AlertCircle,
  Ban,
  CheckCircle
} from 'lucide-react';
import { containerService } from '../../services/containerService';
import { trancheService } from '../../services/trancheService';
import { userService } from '../../services/userService';
import { blockageService } from '../../services/blockageService';
import '../../styles/Form.css';

const RDVForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const safeInitialData = initialData || {};
  
  const [containers, setContainers] = useState([]);
  const [allTranches, setAllTranches] = useState([]);
  const [availableTranches, setAvailableTranches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [blockedTrancheIds, setBlockedTrancheIds] = useState([]);
  const [formData, setFormData] = useState({
    cin: safeInitialData.cin || '',
    transporterName: safeInitialData.transporterName || '',
    truckPlate: safeInitialData.truckPlate || '',
    date: safeInitialData.date ? safeInitialData.date.split('T')[0] : '',
    trancheId: safeInitialData.trancheId || '',
    containerId: safeInitialData.containerId || '',
    createdById: safeInitialData.createdById || ''
  });

  useEffect(() => {
    fetchFormData();
  }, []);

  useEffect(() => {
    // When date changes, fetch blocked tranches for that date
    if (formData.date) {
      fetchBlockedTranches();
    } else {
      // If no date selected, show all tranches
      setAvailableTranches(allTranches);
      setBlockedTrancheIds([]);
    }
  }, [formData.date, allTranches]);

  useEffect(() => {
    // Filter available tranches - HIDE blocked ones completely
    if (allTranches.length > 0 && blockedTrancheIds.length >= 0) {
      // Filter out blocked tranches - they won't appear in the dropdown at all
      const available = allTranches.filter(
        tranche => !blockedTrancheIds.includes(tranche.id)
      );
      setAvailableTranches(available);
      
      // If current selected tranche is blocked, clear the selection
      if (formData.trancheId && blockedTrancheIds.includes(parseInt(formData.trancheId))) {
        setFormData(prev => ({ ...prev, trancheId: '' }));
      }
    }
  }, [blockedTrancheIds, allTranches]);

  const fetchFormData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [containersRes, tranchesRes, usersRes] = await Promise.all([
        containerService.getAll(),
        trancheService.getAll(),
        userService.getAll()
      ]);
      
      setContainers(containersRes.data || []);
      setAllTranches(tranchesRes.data || []);
      setAvailableTranches(tranchesRes.data || []);
      
      // Filter users to only show RESPONSABLE_TRANSPORTEURS for creation
      const filteredUsers = (usersRes.data || []).filter(
        user => user.role === 'RESPONSABLE_TRANSPORTEURS'
      );
      setUsers(filteredUsers);
      
    } catch (err) {
      console.error('Error fetching form data:', err);
      setError('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  const fetchBlockedTranches = async () => {
    if (!formData.date) return;
    
    try {
      // Get all blockages
      const response = await blockageService.getAll();
      const allBlockages = response.data || [];
      
      // Filter blockages that are active and for the selected date
      const blockedIds = allBlockages
        .filter(blockage => blockage.active && blockage.date === formData.date)
        .map(blockage => blockage.trancheId);
      
      setBlockedTrancheIds(blockedIds);
      
    } catch (err) {
      console.error('Error fetching blocked tranches:', err);
      // If error, don't block any tranches
      setBlockedTrancheIds([]);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.cin.trim()) {
      alert('CIN is required');
      return false;
    }
    if (!formData.transporterName.trim()) {
      alert('Transporter name is required');
      return false;
    }
    if (!formData.truckPlate.trim()) {
      alert('Truck plate is required');
      return false;
    }
    if (!formData.date) {
      alert('Date is required');
      return false;
    }
    if (!formData.trancheId) {
      alert('Please select a tranche');
      return false;
    }
    if (!formData.containerId) {
      alert('Please select a container');
      return false;
    }
    if (!formData.createdById) {
      alert('Please select a user');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Double-check if selected tranche is blocked (should not happen but safety check)
    if (blockedTrancheIds.includes(parseInt(formData.trancheId))) {
      alert('This tranche is blocked for the selected date');
      return;
    }

    setIsSubmitting(true);

    // Prepare data for submission
    const submitData = {
      cin: formData.cin.trim(),
      transporterName: formData.transporterName.trim(),
      truckPlate: formData.truckPlate.trim(),
      date: formData.date,
      trancheId: parseInt(formData.trancheId, 10),
      containerId: parseInt(formData.containerId, 10),
      createdById: parseInt(formData.createdById, 10)
    };

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Submission error:', error);
      setError(error.response?.data?.message || 'Error submitting form');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="form-loading">
        <div className="loading-spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        <p>Loading form data...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      {error && (
        <div className="error-banner">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="form-fields">
        {/* First Row: CIN and Transporter */}
        <div className="form-row">
          <div className="form-field">
            <label className="field-label">
              <FileText size={16} />
              CIN <span className="required">*</span>
            </label>
            <input
              type="text"
              name="cin"
              value={formData.cin}
              onChange={handleChange}
              placeholder="Enter CIN number"
              className="field-input"
              maxLength="20"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">
              <User size={16} />
              Transporter Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="transporterName"
              value={formData.transporterName}
              onChange={handleChange}
              placeholder="Enter transporter name"
              className="field-input"
              required
            />
          </div>
        </div>

        {/* Second Row: Truck Plate and Date */}
        <div className="form-row">
          <div className="form-field">
            <label className="field-label">
              <Truck size={16} />
              Truck Plate <span className="required">*</span>
            </label>
            <input
              type="text"
              name="truckPlate"
              value={formData.truckPlate}
              onChange={handleChange}
              placeholder="Enter truck plate"
              className="field-input"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">
              <Calendar size={16} />
              Date <span className="required">*</span>
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={getMinDate()}
              className="field-input"
              required
            />
          </div>
        </div>

        {/* Third Row: Tranche and Container */}
        <div className="form-row">
          <div className="form-field">
            <label className="field-label">
              <Clock size={16} />
              Tranche <span className="required">*</span>
            </label>
            <select
              name="trancheId"
              value={formData.trancheId}
              onChange={handleChange}
              className="field-input"
              disabled={availableTranches.length === 0}
              required
            >
              <option value="">
                {!formData.date 
                  ? '📅 Select a date first' 
                  : availableTranches.length === 0 
                    ? '🚫 No available tranches for this date' 
                    : '⏰ Select a tranche'
                }
              </option>
              {/* Only show tranches that are NOT blocked - they are completely hidden */}
              {availableTranches.map(tranche => (
                <option key={tranche.id} value={tranche.id}>
                  {tranche.startTime?.substring(0,5)} - {tranche.endTime?.substring(0,5)}
                </option>
              ))}
            </select>
            {!formData.date && (
              <div className="info-message">
                <Calendar size={14} />
                <span>Please select a date to see available tranches</span>
              </div>
            )}
            {formData.date && availableTranches.length === 0 && (
              <div className="blocked-warning">
                <Ban size={14} />
                <span>All tranches are blocked for {new Date(formData.date).toLocaleDateString()}</span>
              </div>
            )}
            {formData.date && availableTranches.length > 0 && (
              <div className="info-message success">
                <CheckCircle size={14} />
                <span>{availableTranches.length} tranche(s) available for this date</span>
              </div>
            )}
          </div>

          <div className="form-field">
            <label className="field-label">
              <Package size={16} />
              Container <span className="required">*</span>
            </label>
            <select
              name="containerId"
              value={formData.containerId}
              onChange={handleChange}
              className="field-input"
              disabled={containers.length === 0}
              required
            >
              <option value="">Select a container</option>
              {containers.map(container => (
                <option key={container.id} value={container.id}>
                  {container.reference} - {container.clientName || 'No Client'}
                </option>
              ))}
            </select>
            {containers.length === 0 && (
              <span className="field-note warning">No containers available</span>
            )}
          </div>
        </div>

        {/* Fourth Row: Created By (full width) */}
        <div className="form-field">
          <label className="field-label">
            <User size={16} />
            Created By <span className="required">*</span>
          </label>
          <select
            name="createdById"
            value={formData.createdById}
            onChange={handleChange}
            className="field-input"
            disabled={users.length === 0}
            required
          >
            <option value="">Select a user</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.username}
              </option>
            ))}
          </select>
          {users.length === 0 && (
            <span className="field-note warning">No eligible users found</span>
          )}
        </div>
      </div>

      {/* Form Actions */}
      <div className="form-actions-modern">
        <button 
          type="submit" 
          className="btn-submit"
          disabled={
            isSubmitting || 
            loading || 
            !formData.date || 
            availableTranches.length === 0
          }
        >
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save RDV'}</span>
        </button>
        <button 
          type="button" 
          className="btn-cancel"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <X size={16} />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default RDVForm;