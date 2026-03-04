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
  AlertCircle
} from 'lucide-react';
import { containerService } from '../../services/containerService';
import { trancheService } from '../../services/trancheService';
import { userService } from '../../services/userService';
import '../../styles/Form.css';

const RDVForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const safeInitialData = initialData || {};
  
  const [containers, setContainers] = useState([]);
  const [tranches, setTranches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      setTranches(tranchesRes.data || []);
      setUsers((usersRes.data || []).filter(u => u.role === 'RESPONSABLE_TRANSPORTEURS'));
    } catch (err) {
      console.error('Error fetching form data:', err);
      setError('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.cin) return false;
    if (!formData.transporterName) return false;
    if (!formData.truckPlate) return false;
    if (!formData.date) return false;
    if (!formData.trancheId) return false;
    if (!formData.containerId) return false;
    if (!formData.createdById) return false;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      alert('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    const submitData = {
      cin: formData.cin,
      transporterName: formData.transporterName,
      truckPlate: formData.truckPlate,
      date: formData.date,
      trancheId: parseInt(formData.trancheId, 10),
      containerId: parseInt(formData.containerId, 10),
      createdById: parseInt(formData.createdById, 10)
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
              placeholder="Enter CIN"
              className="field-input"
              required
            />
          </div>

          <div className="form-field">
            <label className="field-label">
              <User size={16} />
              Transporter <span className="required">*</span>
            </label>
            <input
              type="text"
              name="transporterName"
              value={formData.transporterName}
              onChange={handleChange}
              placeholder="Transporter name"
              className="field-input"
              required
            />
          </div>
        </div>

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
              placeholder="Truck plate"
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
              className="field-input"
              required
            />
          </div>
        </div>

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
              required
            >
              <option value="">Select tranche</option>
              {tranches.map(t => (
                <option key={t.id} value={t.id}>
                  {t.startTime} - {t.endTime}
                </option>
              ))}
            </select>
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
              required
            >
              <option value="">Select container</option>
              {containers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.reference}
                </option>
              ))}
            </select>
          </div>
        </div>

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
            required
          >
            <option value="">Select user</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>
                {u.username}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions-modern">
        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save RDV'}</span>
        </button>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          <X size={16} />
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
};

export default RDVForm;