import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RefreshCw, 
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  CheckSquare,
  User,
  Truck,
  FileText,
  Eye,
  Package,
  AlertCircle,
  MoreVertical,
  Download,
  Printer,
  CalendarCheck,
  CalendarX,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Hash,
  Info,
  Ban
} from 'lucide-react';
import { rdvService } from '../../services/rdvService';
import Modal from '../common/Modal';
import RDVForm from './RDVForm';
import ErrorBoundary from '../ErrorBoundary';
import '../../styles/RDVs.css';

const RDVList = () => {
  const [rdvs, setRdvs] = useState([]);
  const [filteredRdvs, setFilteredRdvs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedRdv, setSelectedRdv] = useState(null);
  const [viewingRdv, setViewingRdv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    fetchRdvs();
  }, []);

  useEffect(() => {
    filterRdvs();
  }, [searchTerm, statusFilter, rdvs]);

  const fetchRdvs = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching RDVs from backend...');
      const response = await rdvService.getAll();
      console.log('RDVs fetched:', response.data);
      setRdvs(response.data || []);
      setFilteredRdvs(response.data || []);
    } catch (err) {
      console.error('Error fetching RDVs:', err);
      setError(err.response?.data?.message || 'Failed to load RDVs');
    } finally {
      setLoading(false);
    }
  };

  const filterRdvs = () => {
    let filtered = [...rdvs];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(rdv => 
        rdv.cin?.toLowerCase().includes(term) ||
        rdv.transporterName?.toLowerCase().includes(term) ||
        rdv.truckPlate?.toLowerCase().includes(term) ||
        rdv.clientName?.toLowerCase().includes(term) ||
        rdv.containerReference?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(rdv => rdv.statut === statusFilter);
    }
    
    setFilteredRdvs(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchRdvs();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateRDV = async (rdvData) => {
    try {
      setError('');
      await rdvService.create(rdvData);
      setIsModalOpen(false);
      fetchRdvs();
    } catch (err) {
      console.error('Error creating RDV:', err);
      setError(err.response?.data?.message || 'Error creating RDV');
    }
  };

  const handleUpdateRDV = async (rdvData) => {
    try {
      setError('');
      await rdvService.update(selectedRdv.id, rdvData);
      setIsModalOpen(false);
      setSelectedRdv(null);
      fetchRdvs();
    } catch (err) {
      console.error('Error updating RDV:', err);
      setError(err.response?.data?.message || 'Error updating RDV');
    }
  };

  const handleConfirmRDV = async (id) => {
    if (window.confirm('Are you sure you want to confirm this RDV?')) {
      try {
        setActiveAction('confirm');
        await rdvService.confirm(id);
        fetchRdvs();
      } catch (err) {
        console.error('Error confirming RDV:', err);
        setError(err.response?.data?.message || 'Error confirming RDV');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleCancelRDV = async (id) => {
    if (window.confirm('Are you sure you want to cancel this RDV?')) {
      try {
        setActiveAction('cancel');
        await rdvService.cancel(id);
        fetchRdvs();
      } catch (err) {
        console.error('Error cancelling RDV:', err);
        setError(err.response?.data?.message || 'Error cancelling RDV');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleDeleteRDV = async (id) => {
    if (window.confirm('Are you sure you want to delete this RDV?')) {
      try {
        setActiveAction('delete');
        await rdvService.delete(id);
        fetchRdvs();
      } catch (err) {
        console.error('Error deleting RDV:', err);
        setError(err.response?.data?.message || 'Error deleting RDV');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleViewRDV = (rdv) => {
    console.log('Viewing RDV:', rdv);
    setViewingRdv(rdv);
    setIsViewModalOpen(true);
  };

  const handleExportRDV = (rdv) => {
    const data = `
╔══════════════════════════════════════════╗
║           RDV #${rdv.id} - DETAILS           ║
╚══════════════════════════════════════════╝

📋 RDV INFORMATION
────────────────────────────────────────────
ID: ${rdv.id}
CIN: ${rdv.cin || 'N/A'}
Status: ${rdv.statut || 'N/A'}

🚚 TRANSPORTER DETAILS
────────────────────────────────────────────
Name: ${rdv.transporterName || 'N/A'}
Truck Plate: ${rdv.truckPlate || 'N/A'}

📅 SCHEDULE
────────────────────────────────────────────
Date: ${rdv.date ? new Date(rdv.date).toLocaleDateString() : 'N/A'}
Time Slot: ${rdv.trancheTime || 'N/A'}

📦 CONTAINER & CLIENT
────────────────────────────────────────────
Container: ${rdv.containerReference || 'N/A'}
Client: ${rdv.clientName || 'N/A'}

════════════════════════════════════════════
Generated on: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RDV_${rdv.id}_${rdv.cin || 'export'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintRDV = (rdv) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>RDV #${rdv.id}</title>
          <style>
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
              padding: 40px;
              background: #f8fafc;
              color: #1e293b;
            }
            .container {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              border-radius: 24px;
              padding: 32px;
              box-shadow: 0 20px 40px rgba(0,0,0,0.08);
            }
            .header {
              display: flex;
              align-items: center;
              gap: 20px;
              margin-bottom: 32px;
              padding-bottom: 20px;
              border-bottom: 3px solid #1881BC;
            }
            .header-icon {
              width: 64px;
              height: 64px;
              background: linear-gradient(135deg, #1881BC15, #113E6C15);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 32px;
            }
            .header-title h1 {
              color: #113E6C;
              font-size: 28px;
              margin-bottom: 4px;
            }
            .status-badge {
              display: inline-block;
              padding: 6px 16px;
              border-radius: 30px;
              font-size: 14px;
              font-weight: 600;
            }
            .status-CREATED { background: #fef3c7; color: #d97706; }
            .status-CONFIRMED { background: #d1fae5; color: #059669; }
            .status-CANCELLED { background: #fee2e2; color: #dc2626; }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 24px;
              margin-top: 24px;
            }
            .section {
              background: #f8fafc;
              border-radius: 16px;
              padding: 20px;
              border: 1px solid #e2e8f0;
            }
            .section-title {
              display: flex;
              align-items: center;
              gap: 8px;
              font-size: 16px;
              font-weight: 600;
              color: #1881BC;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #1881BC;
            }
            .info-row {
              display: flex;
              margin-bottom: 12px;
              padding: 8px;
              background: white;
              border-radius: 8px;
            }
            .info-label {
              width: 120px;
              font-weight: 500;
              color: #64748b;
            }
            .info-value {
              flex: 1;
              color: #1e293b;
              font-weight: 500;
            }
            .footer {
              margin-top: 32px;
              padding-top: 20px;
              border-top: 2px dashed #e2e8f0;
              text-align: center;
              color: #94a3b8;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="header-icon">📅</div>
              <div class="header-title">
                <h1>RDV #${rdv.id}</h1>
                <span class="status-badge status-${rdv.statut}">${rdv.statut}</span>
              </div>
            </div>
            
            <div class="grid">
              <div class="section">
                <div class="section-title">
                  <span>📋</span>
                  RDV Information
                </div>
                <div class="info-row">
                  <span class="info-label">CIN:</span>
                  <span class="info-value">${rdv.cin || 'N/A'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">#${rdv.id}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>🚚</span>
                  Transporter Details
                </div>
                <div class="info-row">
                  <span class="info-label">Name:</span>
                  <span class="info-value">${rdv.transporterName || 'N/A'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Truck Plate:</span>
                  <span class="info-value">${rdv.truckPlate || 'N/A'}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📅</span>
                  Schedule
                </div>
                <div class="info-row">
                  <span class="info-label">Date:</span>
                  <span class="info-value">${rdv.date ? new Date(rdv.date).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Time Slot:</span>
                  <span class="info-value">${rdv.trancheTime || 'N/A'}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📦</span>
                  Container & Client
                </div>
                <div class="info-row">
                  <span class="info-label">Container:</span>
                  <span class="info-value">${rdv.containerReference || 'N/A'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Client:</span>
                  <span class="info-value">${rdv.clientName || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div class="footer">
              Generated on ${new Date().toLocaleString()} • RDV Management System
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'CREATED': return <CalendarClock size={16} className="status-icon" />;
      case 'CONFIRMED': return <CheckCircle size={16} className="status-icon" />;
      case 'CANCELLED': return <XCircle size={16} className="status-icon" />;
      default: return <Clock size={16} />;
    }
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'CREATED': return 'status-created';
      case 'CONFIRMED': return 'status-confirmed';
      case 'CANCELLED': return 'status-cancelled';
      default: return '';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const stats = {
    total: rdvs.length,
    created: rdvs.filter(r => r.statut === 'CREATED').length,
    confirmed: rdvs.filter(r => r.statut === 'CONFIRMED').length,
    cancelled: rdvs.filter(r => r.statut === 'CANCELLED').length
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Loading RDVs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rdvs-dashboard">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <Calendar size={32} />
          </div>
          <div>
            <h1 className="header-title">RDV Management</h1>
            <p className="header-subtitle">Schedule and manage appointments</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by CIN, transporter, container..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-wrapper">
            <Filter size={18} className="filter-icon" />
            <select 
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="CREATED">Created</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
            title="Refresh"
          >
            <RefreshCw size={18} className={refreshing ? 'spin' : ''} />
          </button>
          
          <button 
            className="create-btn"
            onClick={() => {
              setSelectedRdv(null);
              setIsModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>New RDV</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card created">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Created</span>
            <span className="stat-value">{stats.created}</span>
          </div>
        </div>
        <div className="stat-card confirmed">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Confirmed</span>
            <span className="stat-value">{stats.confirmed}</span>
          </div>
        </div>
        <div className="stat-card cancelled">
          <div className="stat-icon">
            <XCircle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Cancelled</span>
            <span className="stat-value">{stats.cancelled}</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchRdvs} className="retry-btn">
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* RDVs Grid */}
      <div className="rdvs-grid">
        {filteredRdvs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <Calendar size={64} />
            </div>
            <h3>No RDVs Found</h3>
            <p>Create your first appointment to get started</p>
            <button 
              className="empty-create-btn"
              onClick={() => {
                setSelectedRdv(null);
                setIsModalOpen(true);
              }}
            >
              <Plus size={20} />
              New RDV
            </button>
          </div>
        ) : (
          filteredRdvs.map((rdv) => (
            <div key={rdv.id} className={`rdv-card ${expandedCards[rdv.id] ? 'expanded' : ''}`}>
              {/* Card Header */}
              <div className="card-header" onClick={() => toggleCard(rdv.id)}>
                <div className="rdv-info">
                  <div className="rdv-avatar">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="rdv-title">RDV #{rdv.id}</h3>
                    <span className={`status-badge ${getStatusClass(rdv.statut)}`}>
                      {getStatusIcon(rdv.statut)}
                      {rdv.statut}
                    </span>
                  </div>
                </div>
                <button className="expand-btn">
                  {expandedCards[rdv.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </button>
              </div>

              {/* Card Preview */}
              <div className="card-preview">
                <div className="preview-item">
                  <User size={14} />
                  <span className="preview-label">Transporter:</span>
                  <span className="preview-value">{rdv.transporterName || 'N/A'}</span>
                </div>
                <div className="preview-item">
                  <Truck size={14} />
                  <span className="preview-label">Truck:</span>
                  <span className="preview-value">{rdv.truckPlate || 'N/A'}</span>
                </div>
                <div className="preview-item">
                  <Calendar size={14} />
                  <span className="preview-label">Date:</span>
                  <span className="preview-value">{rdv.date ? formatDate(rdv.date) : 'N/A'}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedCards[rdv.id] && (
                <div className="card-details">
                  <div className="details-grid">
                    <div className="detail-item">
                      <Hash size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">CIN</span>
                        <span className="detail-value">{rdv.cin || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Package size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Container</span>
                        <span className="detail-value">{rdv.containerReference || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <MapPin size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Client</span>
                        <span className="detail-value">{rdv.clientName || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Time Slot</span>
                        <span className="detail-value">{rdv.trancheTime || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewRDV(rdv)}
                      title="View Details"
                    >
                      <Eye size={16} />
                      <span>View</span>
                    </button>
                    
                    {rdv.statut === 'CREATED' && (
                      <>
                        <button 
                          className="action-btn confirm"
                          onClick={() => handleConfirmRDV(rdv.id)}
                          disabled={activeAction === 'confirm'}
                          title="Confirm RDV"
                        >
                          <CheckSquare size={16} />
                          <span>Confirm</span>
                        </button>
                        <button 
                          className="action-btn edit"
                          onClick={() => {
                            setSelectedRdv(rdv);
                            setIsModalOpen(true);
                          }}
                          title="Edit RDV"
                        >
                          <Edit size={16} />
                          <span>Edit</span>
                        </button>
                        <button 
                          className="action-btn cancel"
                          onClick={() => handleCancelRDV(rdv.id)}
                          disabled={activeAction === 'cancel'}
                          title="Cancel RDV"
                        >
                          <XCircle size={16} />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                    
                    {rdv.statut === 'CONFIRMED' && (
                      <button 
                        className="action-btn cancel"
                        onClick={() => handleCancelRDV(rdv.id)}
                        disabled={activeAction === 'cancel'}
                        title="Cancel RDV"
                      >
                        <XCircle size={16} />
                        <span>Cancel</span>
                      </button>
                    )}
                    
                    <button 
                      className="action-btn delete"
                      onClick={() => handleDeleteRDV(rdv.id)}
                      disabled={activeAction === 'delete'}
                      title="Delete RDV"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                    
                    <div className="action-dropdown">
                      <button className="action-btn more" title="More Actions">
                        <MoreVertical size={16} />
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleExportRDV(rdv)}>
                          <Download size={14} />
                          Export
                        </button>
                        <button onClick={() => handlePrintRDV(rdv)}>
                          <Printer size={14} />
                          Print
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedRdv(null);
          setError('');
        }}
        title={selectedRdv ? 'Edit RDV' : 'Create New RDV'}
      >
        <ErrorBoundary>
          <RDVForm
            onSubmit={selectedRdv ? handleUpdateRDV : handleCreateRDV}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedRdv(null);
              setError('');
            }}
            initialData={selectedRdv}
          />
        </ErrorBoundary>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingRdv(null);
        }}
        title="RDV Details"
      >
        {viewingRdv ? (
          <div className="rdv-details-modal">
            {/* Status Header */}
            <div className="details-status-header">
              <div className="status-icon-large">
                {viewingRdv.statut === 'CREATED' && <CalendarClock size={48} />}
                {viewingRdv.statut === 'CONFIRMED' && <CheckCircle size={48} />}
                {viewingRdv.statut === 'CANCELLED' && <XCircle size={48} />}
              </div>
              <div className="status-info">
                <h2>RDV #{viewingRdv.id}</h2>
                <span className={`status-badge-large ${getStatusClass(viewingRdv.statut)}`}>
                  {viewingRdv.statut}
                </span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="details-sections">
              {/* RDV Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <FileText size={18} />
                  RDV Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">ID:</span>
                    <span className="details-value">#{viewingRdv.id}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">CIN:</span>
                    <span className="details-value">{viewingRdv.cin || 'N/A'}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Status:</span>
                    <span className={`status-badge-small ${getStatusClass(viewingRdv.statut)}`}>
                      {getStatusIcon(viewingRdv.statut)}
                      {viewingRdv.statut}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transporter Details */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Truck size={18} />
                  Transporter Details
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Name:</span>
                    <span className="details-value">{viewingRdv.transporterName || 'N/A'}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Truck Plate:</span>
                    <span className="details-value">{viewingRdv.truckPlate || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Schedule */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Calendar size={18} />
                  Schedule
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Date:</span>
                    <span className="details-value">{viewingRdv.date ? formatDate(viewingRdv.date) : 'N/A'}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Time Slot:</span>
                    <span className="details-value">{viewingRdv.trancheTime || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Container & Client */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Package size={18} />
                  Container & Client
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Container:</span>
                    <span className="details-value">{viewingRdv.containerReference || 'N/A'}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Client:</span>
                    <span className="details-value">{viewingRdv.clientName || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="details-actions">
              <button className="details-action-btn" onClick={() => handleExportRDV(viewingRdv)}>
                <Download size={16} />
                Export
              </button>
              <button className="details-action-btn" onClick={() => handlePrintRDV(viewingRdv)}>
                <Printer size={16} />
                Print
              </button>
            </div>
          </div>
        ) : (
          <div className="details-loading">
            <div className="loading-spinner">
              <div className="spinner-ring"></div>
              <div className="spinner-ring"></div>
              <div className="spinner-ring"></div>
            </div>
            <p>Loading details...</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default RDVList;