import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RefreshCw, 
  Filter,
  Box,
  Tag,
  Building2,
  Eye,
  MoreVertical,
  Download,
  Printer,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Hash,
  Calendar,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { containerService } from '../../services/containerService';
import Modal from '../common/Modal';
import ContainerForm from './ContainerForm';
import ErrorBoundary from '../ErrorBoundary';
import '../../styles/Containers.css';

const ContainerList = () => {
  const [containers, setContainers] = useState([]);
  const [filteredContainers, setFilteredContainers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(null);
  const [viewingContainer, setViewingContainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    fetchContainers();
  }, []);

  useEffect(() => {
    filterContainers();
  }, [searchTerm, statusFilter, containers]);

  const fetchContainers = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching containers...');
      const response = await containerService.getAll();
      console.log('Containers fetched:', response.data);
      setContainers(response.data || []);
      setFilteredContainers(response.data || []);
    } catch (err) {
      console.error('Error fetching containers:', err);
      setError(err.response?.data?.message || 'Failed to load containers');
    } finally {
      setLoading(false);
    }
  };

  const filterContainers = () => {
    let filtered = [...containers];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(container => 
        container.reference?.toLowerCase().includes(term) ||
        container.clientName?.toLowerCase().includes(term)
      );
    }
    
    // Mock status filter - in real app, you'd have a status field
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((_, index) => {
        if (statusFilter === 'AVAILABLE') return index % 3 === 0;
        if (statusFilter === 'ASSIGNED') return index % 3 === 1;
        if (statusFilter === 'MAINTENANCE') return index % 3 === 2;
        return true;
      });
    }
    
    setFilteredContainers(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchContainers();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateContainer = async (containerData) => {
    try {
      setError('');
      await containerService.create(containerData);
      setIsModalOpen(false);
      fetchContainers();
    } catch (err) {
      console.error('Error creating container:', err);
      setError(err.response?.data?.message || 'Error creating container');
    }
  };

  const handleUpdateContainer = async (containerData) => {
    try {
      setError('');
      await containerService.update(selectedContainer.id, containerData);
      setIsModalOpen(false);
      setSelectedContainer(null);
      fetchContainers();
    } catch (err) {
      console.error('Error updating container:', err);
      setError(err.response?.data?.message || 'Error updating container');
    }
  };

  const handleDeleteContainer = async (id) => {
    if (window.confirm('Are you sure you want to delete this container?')) {
      try {
        setActiveAction('delete');
        await containerService.delete(id);
        fetchContainers();
      } catch (err) {
        console.error('Error deleting container:', err);
        setError(err.response?.data?.message || 'Error deleting container');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleViewContainer = (container) => {
    console.log('Viewing container:', container);
    setViewingContainer(container);
    setIsViewModalOpen(true);
  };

  const handleExportContainer = (container) => {
    const data = `
╔══════════════════════════════════════════╗
║         CONTAINER #${container.id} - DETAILS        ║
╚══════════════════════════════════════════╝

📦 CONTAINER INFORMATION
────────────────────────────────────────────
ID: ${container.id}
Reference: ${container.reference}
Status: ${getContainerStatus(container.id)}

🏢 CLIENT INFORMATION
────────────────────────────────────────────
Client: ${container.clientName || 'Unassigned'}

📊 STATISTICS
────────────────────────────────────────────
Created: ${new Date().toLocaleDateString()}
Last Updated: ${new Date().toLocaleDateString()}

════════════════════════════════════════════
Generated on: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Container_${container.reference}_${container.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintContainer = (container) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Container #${container.id}</title>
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
              border-bottom: 3px solid #f39c12;
            }
            .header-icon {
              width: 64px;
              height: 64px;
              background: linear-gradient(135deg, #f39c1215, #e67e2215);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 32px;
            }
            .header-title h1 {
              color: #e67e22;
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
            .status-available { background: #d1fae5; color: #059669; }
            .status-assigned { background: #dbeafe; color: #2563eb; }
            .status-maintenance { background: #fee2e2; color: #dc2626; }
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
              color: #f39c12;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #f39c12;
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
              <div class="header-icon">📦</div>
              <div class="header-title">
                <h1>Container ${container.reference}</h1>
                <span class="status-badge status-${getContainerStatusClass(container.id)}">
                  ${getContainerStatus(container.id)}
                </span>
              </div>
            </div>
            
            <div class="grid">
              <div class="section">
                <div class="section-title">
                  <span>📋</span>
                  Container Information
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">#${container.id}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Reference:</span>
                  <span class="info-value">${container.reference}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>🏢</span>
                  Client Information
                </div>
                <div class="info-row">
                  <span class="info-label">Client:</span>
                  <span class="info-value">${container.clientName || 'Unassigned'}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📊</span>
                  Statistics
                </div>
                <div class="info-row">
                  <span class="info-label">Created:</span>
                  <span class="info-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Last Updated:</span>
                  <span class="info-value">${new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📦</span>
                  Status
                </div>
                <div class="info-row">
                  <span class="info-label">Current Status:</span>
                  <span class="info-value">${getContainerStatus(container.id)}</span>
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

  const getContainerStatus = (id) => {
    // Mock status based on ID - in real app, you'd have a status field
    const statuses = ['Available', 'Assigned', 'Maintenance'];
    return statuses[id % 3];
  };

  const getContainerStatusClass = (id) => {
    const statuses = ['available', 'assigned', 'maintenance'];
    return statuses[id % 3];
  };

  const getStatusIcon = (id) => {
    const status = getContainerStatus(id);
    switch(status) {
      case 'Available': return <CheckCircle size={14} className="status-icon" />;
      case 'Assigned': return <Package size={14} className="status-icon" />;
      case 'Maintenance': return <Clock size={14} className="status-icon" />;
      default: return <Box size={14} />;
    }
  };

  const getStatusClass = (id) => {
    const status = getContainerStatus(id);
    switch(status) {
      case 'Available': return 'status-available';
      case 'Assigned': return 'status-assigned';
      case 'Maintenance': return 'status-maintenance';
      default: return '';
    }
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const stats = {
    total: containers.length,
    available: containers.filter((_, i) => i % 3 === 0).length,
    assigned: containers.filter((_, i) => i % 3 === 1).length,
    maintenance: containers.filter((_, i) => i % 3 === 2).length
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
          <p className="loading-text">Loading containers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="containers-dashboard">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <Package size={32} />
          </div>
          <div>
            <h1 className="header-title">Container Management</h1>
            <p className="header-subtitle">Track and manage your containers</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by reference or client..."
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
              <option value="AVAILABLE">Available</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="MAINTENANCE">Maintenance</option>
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
              setSelectedContainer(null);
              setIsModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>New Container</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <Package size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card available">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Available</span>
            <span className="stat-value">{stats.available}</span>
          </div>
        </div>
        <div className="stat-card assigned">
          <div className="stat-icon">
            <Box size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Assigned</span>
            <span className="stat-value">{stats.assigned}</span>
          </div>
        </div>
        <div className="stat-card maintenance">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Maintenance</span>
            <span className="stat-value">{stats.maintenance}</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchContainers} className="retry-btn">
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Containers Grid */}
      <div className="containers-grid">
        {filteredContainers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <Package size={64} />
            </div>
            <h3>No Containers Found</h3>
            <p>Create your first container to get started</p>
            <button 
              className="empty-create-btn"
              onClick={() => {
                setSelectedContainer(null);
                setIsModalOpen(true);
              }}
            >
              <Plus size={20} />
              Add Container
            </button>
          </div>
        ) : (
          filteredContainers.map((container) => (
            <div key={container.id} className={`container-card ${expandedCards[container.id] ? 'expanded' : ''}`}>
              {/* Card Header */}
              <div className="card-header" onClick={() => toggleCard(container.id)}>
                <div className="container-info">
                  <div className="container-avatar">
                    <Box size={24} />
                  </div>
                  <div>
                    <h3 className="container-reference">{container.reference}</h3>
                    <span className="container-id">ID: #{container.id}</span>
                  </div>
                </div>
                <div className="header-right">
                  <span className={`status-badge ${getStatusClass(container.id)}`}>
                    {getStatusIcon(container.id)}
                    {getContainerStatus(container.id)}
                  </span>
                  <button className="expand-btn">
                    {expandedCards[container.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </button>
                </div>
              </div>

              {/* Card Preview */}
              <div className="card-preview">
                <div className="preview-item">
                  <Building2 size={14} />
                  <span className="preview-label">Client:</span>
                  <span className="preview-value">{container.clientName || 'Unassigned'}</span>
                </div>
                <div className="preview-item">
                  <Tag size={14} />
                  <span className="preview-label">Reference:</span>
                  <span className="preview-value">{container.reference}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedCards[container.id] && (
                <div className="card-details">
                  <div className="details-grid">
                    <div className="detail-item">
                      <Hash size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">ID</span>
                        <span className="detail-value">#{container.id}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Tag size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Reference</span>
                        <span className="detail-value">{container.reference}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Building2 size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Client</span>
                        <span className="detail-value">{container.clientName || 'Unassigned'}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Calendar size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Added</span>
                        <span className="detail-value">{new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewContainer(container)}
                      title="View Details"
                    >
                      <Eye size={16} />
                      <span>View</span>
                    </button>
                    
                    <button 
                      className="action-btn edit"
                      onClick={() => {
                        setSelectedContainer(container);
                        setIsModalOpen(true);
                      }}
                      title="Edit Container"
                    >
                      <Edit size={16} />
                      <span>Edit</span>
                    </button>
                    
                    <button 
                      className="action-btn delete"
                      onClick={() => handleDeleteContainer(container.id)}
                      disabled={activeAction === 'delete'}
                      title="Delete Container"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                    
                    <div className="action-dropdown">
                      <button className="action-btn more" title="More Actions">
                        <MoreVertical size={16} />
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleExportContainer(container)}>
                          <Download size={14} />
                          Export
                        </button>
                        <button onClick={() => handlePrintContainer(container)}>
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
          setSelectedContainer(null);
          setError('');
        }}
        title={selectedContainer ? 'Edit Container' : 'Create New Container'}
      >
        <ErrorBoundary>
          <ContainerForm
            onSubmit={selectedContainer ? handleUpdateContainer : handleCreateContainer}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedContainer(null);
              setError('');
            }}
            initialData={selectedContainer}
          />
        </ErrorBoundary>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingContainer(null);
        }}
        title="Container Details"
      >
        {viewingContainer ? (
          <div className="container-details-modal">
            {/* Status Header */}
            <div className="details-status-header">
              <div className="status-icon-large">
                <Package size={48} />
              </div>
              <div className="status-info">
                <h2>{viewingContainer.reference}</h2>
                <span className={`status-badge-large ${getStatusClass(viewingContainer.id)}`}>
                  {getStatusIcon(viewingContainer.id)}
                  {getContainerStatus(viewingContainer.id)}
                </span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="details-sections">
              {/* Container Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Package size={18} />
                  Container Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">ID:</span>
                    <span className="details-value">#{viewingContainer.id}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Reference:</span>
                    <span className="details-value">{viewingContainer.reference}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Status:</span>
                    <span className={`status-badge-small ${getStatusClass(viewingContainer.id)}`}>
                      {getStatusIcon(viewingContainer.id)}
                      {getContainerStatus(viewingContainer.id)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Client Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Building2 size={18} />
                  Client Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Client:</span>
                    <span className="details-value">{viewingContainer.clientName || 'Unassigned'}</span>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Calendar size={18} />
                  Additional Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Created:</span>
                    <span className="details-value">{new Date().toLocaleDateString()}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Last Updated:</span>
                    <span className="details-value">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Hash size={18} />
                  Statistics
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Total RDVs:</span>
                    <span className="details-value">{Math.floor(Math.random() * 20) + 1}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="details-actions">
              <button className="details-action-btn" onClick={() => handleExportContainer(viewingContainer)}>
                <Download size={16} />
                Export
              </button>
              <button className="details-action-btn" onClick={() => handlePrintContainer(viewingContainer)}>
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

export default ContainerList;