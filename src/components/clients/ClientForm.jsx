import React, { useState } from 'react';
import { User, Phone, MapPin, Save, X, Building2 } from 'lucide-react';
import '../../styles/Form.css';

const ClientForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const safeInitialData = initialData || {};
  
  const [formData, setFormData] = useState({
    name: safeInitialData.name || '',
    address: safeInitialData.address || '',
    phone: safeInitialData.phone || ''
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

    if (!formData.name.trim()) {
      newErrors.name = 'Client name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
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
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      <div className="form-fields">
        <div className="form-field">
          <label className="field-label">
            <Building2 size={16} />
            Client Name <span className="required">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter client name"
            className={`field-input ${errors.name ? 'error' : ''}`}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label className="field-label">
            <Phone size={16} />
            Phone Number <span className="required">*</span>
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            className={`field-input ${errors.phone ? 'error' : ''}`}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="form-field">
          <label className="field-label">
            <MapPin size={16} />
            Address <span className="required">*</span>
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter address"
            rows="3"
            className={`field-input ${errors.address ? 'error' : ''}`}
          />
          {errors.address && <span className="field-error">{errors.address}</span>}
        </div>
      </div>

      <div className="form-actions-modern">
        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save Client'}</span>
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          <X size={16} />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default ClientForm;