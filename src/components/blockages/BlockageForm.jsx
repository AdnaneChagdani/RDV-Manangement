import React, { useState } from 'react';
import { Ban, Calendar, Clock, Save, X, AlertCircle, FileText } from 'lucide-react';
import '../../styles/Form.css';

const BlockageForm = ({ onSubmit, onCancel, tranches = [], existingBlockages = [] }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    trancheId: '',
    reason: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateError, setDuplicateError] = useState('');
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
    setDuplicateError('');
    setServerError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    if (!formData.trancheId) {
      newErrors.trancheId = 'Please select a tranche';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Reason is required';
    } else if (formData.reason.length < 3) {
      newErrors.reason = 'Reason must be at least 3 characters';
    } else if (formData.reason.length > 200) {
      newErrors.reason = 'Reason must be less than 200 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkIfAlreadyBlocked = () => {
    if (!formData.date || !formData.trancheId) return false;
    
    const existing = existingBlockages.find(
      b => b.date === formData.date && 
           b.trancheId === parseInt(formData.trancheId, 10) && 
           b.active === true
    );
    
    if (existing) {
      setDuplicateError('This tranche is already blocked for this date');
      return true;
    }
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (checkIfAlreadyBlocked()) {
      return;
    }

    setIsSubmitting(true);
    setServerError('');
    
  
    const submitData = {
      date: formData.date,
      trancheId: parseInt(formData.trancheId, 10),
      reason: formData.reason.trim()
    };

    console.log('Submitting blockage data to backend:', JSON.stringify(submitData, null, 2));

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Full error object:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error headers:', error.response?.headers);
      
      
      let errorMessage = 'Unknown error occurred';
      
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else {
          errorMessage = JSON.stringify(error.response.data);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setServerError(`Server error: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  
  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      {/* Server Error Display */}
      {serverError && (
        <div className="error-banner" style={{ marginBottom: '20px', backgroundColor: '#fee', borderLeftColor: '#e74c3c' }}>
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      {/* Duplicate Error Display */}
      {duplicateError && (
        <div className="error-banner" style={{ marginBottom: '20px', backgroundColor: '#fff3cd', borderLeftColor: '#f39c12' }}>
          <AlertCircle size={18} />
          <span>{duplicateError}</span>
        </div>
      )}

      <div className="form-fields">
        {/* Date Field */}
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
            className={`field-input ${errors.date ? 'error' : ''}`}
            min={getMinDate()}
            required
          />
          {errors.date && <span className="field-error">{errors.date}</span>}
          <span className="field-note">Select the date to block</span>
        </div>

        {/* Tranche Field */}
        <div className="form-field">
          <label className="field-label">
            <Clock size={16} />
            Tranche <span className="required">*</span>
          </label>
          <select
            name="trancheId"
            value={formData.trancheId}
            onChange={handleChange}
            className={`field-input ${errors.trancheId ? 'error' : ''}`}
            required
          >
            <option value="">Select a tranche</option>
            {tranches.map(tranche => {
              
              const isBlocked = formData.date && existingBlockages.some(
                b => b.date === formData.date && 
                     b.trancheId === tranche.id && 
                     b.active === true
              );
              
              return (
                <option 
                  key={tranche.id} 
                  value={tranche.id}
                  disabled={isBlocked}
                >
                  {tranche.startTime?.substring(0,5)} - {tranche.endTime?.substring(0,5)}
                  {isBlocked ? ' (Already Blocked)' : ''}
                </option>
              );
            })}
          </select>
          {errors.trancheId && <span className="field-error">{errors.trancheId}</span>}
          {tranches.length === 0 && (
            <span className="field-note warning">No tranches available. Please create a tranche first.</span>
          )}
        </div>

        {/* Reason Field - NEW */}
        <div className="form-field">
          <label className="field-label">
            <FileText size={16} />
            Reason <span className="required">*</span>
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Enter reason for blocking this tranche"
            className={`field-input ${errors.reason ? 'error' : ''}`}
            rows="3"
            maxLength="200"
            required
          />
          {errors.reason && <span className="field-error">{errors.reason}</span>}
          <span className="field-note">
            {formData.reason.length}/200 characters - Provide a clear reason for blocking
          </span>
        </div>
      </div>

      {/* Form Actions */}
      <div className="form-actions-modern">
        <button 
          type="submit" 
          className="btn-submit"
          disabled={isSubmitting || tranches.length === 0}
        >
          <Ban size={16} />
          <span>{isSubmitting ? 'Blocking...' : 'Block Tranche'}</span>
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

export default BlockageForm;