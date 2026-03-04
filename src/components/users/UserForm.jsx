import React, { useState, useEffect } from 'react';
import { User, Shield, Building2, Save, X } from 'lucide-react';
import { clientService } from '../../services/clientService';
import '../../styles/Form.css';

const UserForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const safeInitialData = initialData || {};
  
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    username: safeInitialData.username || '',
    role: safeInitialData.role || '',
    clientId: safeInitialData.clientId || ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await clientService.getAll();
      setClients(response.data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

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

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!formData.role) {
      newErrors.role = 'Role is required';
    }

    if (formData.role === 'RESPONSABLE_TRANSPORTEURS' && !formData.clientId) {
      newErrors.clientId = 'Client is required for this role';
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
      username: formData.username,
      role: formData.role,
      ...(formData.role === 'RESPONSABLE_TRANSPORTEURS' && formData.clientId 
        ? { clientId: parseInt(formData.clientId, 10) } 
        : {})
    };

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleOptions = [
    { value: 'ADMIN_PORT', label: 'Admin Port' },
    { value: 'RESPONSABLE_TRANSPORTEURS', label: 'Responsable Transporteurs' }
  ];

  if (loading) {
    return (
      <div className="form-loading">
        <div className="loading-spinner">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        <p>Loading clients...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      <div className="form-fields">
        <div className="form-field">
          <label className="field-label">
            <User size={16} />
            Username <span className="required">*</span>
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Enter username"
            className={`field-input ${errors.username ? 'error' : ''}`}
          />
          {errors.username && <span className="field-error">{errors.username}</span>}
        </div>

        <div className="form-field">
          <label className="field-label">
            <Shield size={16} />
            Role <span className="required">*</span>
          </label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className={`field-input ${errors.role ? 'error' : ''}`}
          >
            <option value="">Select role</option>
            {roleOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.role && <span className="field-error">{errors.role}</span>}
        </div>

        {formData.role === 'RESPONSABLE_TRANSPORTEURS' && (
          <div className="form-field">
            <label className="field-label">
              <Building2 size={16} />
              Client <span className="required">*</span>
            </label>
            <select
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              className={`field-input ${errors.clientId ? 'error' : ''}`}
            >
              <option value="">Select client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
            {errors.clientId && <span className="field-error">{errors.clientId}</span>}
          </div>
        )}
      </div>

      <div className="form-actions-modern">
        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save User'}</span>
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          <X size={16} />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default UserForm;