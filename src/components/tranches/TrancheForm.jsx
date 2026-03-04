import React, { useState } from 'react';
import { Clock, Users, Save, X } from 'lucide-react';
import '../../styles/Form.css';

const TrancheForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const safeInitialData = initialData || {};
  
  const [formData, setFormData] = useState({
    startTime: safeInitialData.startTime || '',
    endTime: safeInitialData.endTime || '',
    quota: safeInitialData.quota || ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    }

    if (!formData.quota) {
      newErrors.quota = 'Quota is required';
    } else if (formData.quota < 1) {
      newErrors.quota = 'Quota must be at least 1';
    }

    if (formData.startTime && formData.endTime && formData.endTime <= formData.startTime) {
      newErrors.endTime = 'End time must be after start time';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    const submitData = {
      startTime: formData.startTime,
      endTime: formData.endTime,
      quota: parseInt(formData.quota, 10)
    };

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      <div className="form-fields">
        <div className="form-row">
          <div className="form-field">
            <label className="field-label">
              <Clock size={16} />
              Start Time <span className="required">*</span>
            </label>
            <input
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className={`field-input ${errors.startTime ? 'error' : ''}`}
              required
            />
            {errors.startTime && <span className="field-error">{errors.startTime}</span>}
          </div>

          <div className="form-field">
            <label className="field-label">
              <Clock size={16} />
              End Time <span className="required">*</span>
            </label>
            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className={`field-input ${errors.endTime ? 'error' : ''}`}
              required
            />
            {errors.endTime && <span className="field-error">{errors.endTime}</span>}
          </div>
        </div>

        <div className="form-field">
          <label className="field-label">
            <Users size={16} />
            Quota <span className="required">*</span>
          </label>
          <input
            type="number"
            name="quota"
            value={formData.quota}
            onChange={handleChange}
            min="1"
            className={`field-input ${errors.quota ? 'error' : ''}`}
            required
          />
          {errors.quota && <span className="field-error">{errors.quota}</span>}
        </div>
      </div>

      <div className="form-actions-modern">
        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save Time Slot'}</span>
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          <X size={16} />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default TrancheForm;