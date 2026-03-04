import React, { useState, useEffect } from 'react';
import { Package, Building2, Save, X, Hash } from 'lucide-react';
import { clientService } from '../../services/clientService';
import '../../styles/Form.css';

const ContainerForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const safeInitialData = initialData || {};
  
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    reference: safeInitialData.reference || '',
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

    if (!formData.reference.trim()) {
      newErrors.reference = 'Container reference is required';
    }

    if (!formData.clientId) {
      newErrors.clientId = 'Please select a client';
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
      reference: formData.reference.trim(),
      clientId: parseInt(formData.clientId, 10)
    };

    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <Hash size={16} />
            Container Reference <span className="required">*</span>
          </label>
          <input
            type="text"
            name="reference"
            value={formData.reference}
            onChange={handleChange}
            placeholder="e.g., CONT-001"
            className={`field-input ${errors.reference ? 'error' : ''}`}
          />
          {errors.reference && <span className="field-error">{errors.reference}</span>}
        </div>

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
            <option value="">Select a client</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          {errors.clientId && <span className="field-error">{errors.clientId}</span>}
        </div>
      </div>

      <div className="form-actions-modern">
        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save Container'}</span>
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          <X size={16} />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default ContainerForm;