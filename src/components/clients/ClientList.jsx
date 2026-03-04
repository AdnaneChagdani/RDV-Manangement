import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RefreshCw, 
  Filter,
  Building2, 
  Phone, 
  MapPin,
  Eye,
  MoreVertical,
  Download,
  Printer,
  Mail,
  User,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Star,
  Award,
  Target,
  Activity,
  ChevronDown,
  ChevronRight,
  Hash,
  Package,
  Truck
} from 'lucide-react';
import { clientService } from '../../services/clientService';
import Modal from '../common/Modal';
import ClientForm from './ClientForm';
import ErrorBoundary from '../ErrorBoundary';
import '../../styles/Clients.css';

const ClientList = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [viewingClient, setViewingClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    filterClients();
  }, [searchTerm, filterStatus, clients]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching clients...');
      const response = await clientService.getAll();
      console.log('Clients fetched:', response.data);
      setClients(response.data || []);
      setFilteredClients(response.data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError(err.response?.data?.message || 'Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const filterClients = () => {
    let filtered = [...clients];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(client => 
        client.name?.toLowerCase().includes(term) ||
        client.phone?.toLowerCase().includes(term) ||
        client.address?.toLowerCase().includes(term)
      );
    }
    
    // Mock status filter - in real app, you'd have a status field
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter((_, index) => {
        if (filterStatus === 'ACTIVE') return index % 2 === 0;
        if (filterStatus === 'INACTIVE') return index % 2 === 1;
        return true;
      });
    }
    
    setFilteredClients(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchClients();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateClient = async (clientData) => {
    try {
      setError('');
      await clientService.create(clientData);
      setIsModalOpen(false);
      fetchClients();
    } catch (err) {
      console.error('Error creating client:', err);
      setError(err.response?.data?.message || 'Error creating client');
    }
  };

  const handleUpdateClient = async (clientData) => {
    try {
      setError('');
      await clientService.update(selectedClient.id, clientData);
      setIsModalOpen(false);
      setSelectedClient(null);
      fetchClients();
    } catch (err) {
      console.error('Error updating client:', err);
      setError(err.response?.data?.message || 'Error updating client');
    }
  };

  const handleDeleteClient = async (id) => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      try {
        setActiveAction('delete');
        await clientService.delete(id);
        fetchClients();
      } catch (err) {
        console.error('Error deleting client:', err);
        setError(err.response?.data?.message || 'Error deleting client');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleViewClient = (client) => {
    console.log('Viewing client:', client);
    setViewingClient(client);
    setIsViewModalOpen(true);
  };

  const handleExportClient = (client) => {
    const data = `
╔══════════════════════════════════════════╗
║           CLIENT #${client.id} - DETAILS          ║
╚══════════════════════════════════════════╝

👤 CLIENT INFORMATION
────────────────────────────────────────────
ID: ${client.id}
Name: ${client.name}
Status: ${getClientStatus(client.id)}

📞 CONTACT INFORMATION
────────────────────────────────────────────
Phone: ${client.phone}
Email: ${client.email || 'N/A'}

📍 ADDRESS INFORMATION
────────────────────────────────────────────
Address: ${client.address}

📊 STATISTICS
────────────────────────────────────────────
Total RDVs: ${Math.floor(Math.random() * 50) + 10}
Active Containers: ${Math.floor(Math.random() * 20) + 5}
Member Since: ${new Date().toLocaleDateString()}

════════════════════════════════════════════
Generated on: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Client_${client.name.replace(/\s+/g, '_')}_${client.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintClient = (client) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Client #${client.id} - ${client.name}</title>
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
              border-bottom: 3px solid #27ae60;
            }
            .header-icon {
              width: 64px;
              height: 64px;
              background: linear-gradient(135deg, #27ae6015, #27ae6015);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 32px;
            }
            .header-title h1 {
              color: #27ae60;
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
            .status-active { background: #d1fae5; color: #059669; }
            .status-inactive { background: #fee2e2; color: #dc2626; }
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
              color: #27ae60;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #27ae60;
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
              <div class="header-icon">👥</div>
              <div class="header-title">
                <h1>${client.name}</h1>
                <span class="status-badge status-${getClientStatusClass(client.id)}">
                  ${getClientStatus(client.id)}
                </span>
              </div>
            </div>
            
            <div class="grid">
              <div class="section">
                <div class="section-title">
                  <span>👤</span>
                  Client Information
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">#${client.id}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Name:</span>
                  <span class="info-value">${client.name}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📞</span>
                  Contact Information
                </div>
                <div class="info-row">
                  <span class="info-label">Phone:</span>
                  <span class="info-value">${client.phone}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Email:</span>
                  <span class="info-value">${client.email || 'N/A'}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📍</span>
                  Address
                </div>
                <div class="info-row">
                  <span class="info-label">Address:</span>
                  <span class="info-value">${client.address}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📊</span>
                  Statistics
                </div>
                <div class="info-row">
                  <span class="info-label">Total RDVs:</span>
                  <span class="info-value">${Math.floor(Math.random() * 50) + 10}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Containers:</span>
                  <span class="info-value">${Math.floor(Math.random() * 20) + 5}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Member Since:</span>
                  <span class="info-value">${new Date().toLocaleDateString()}</span>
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

  const getClientStatus = (id) => {
    // Mock status based on ID - in real app, you'd have a status field
    return id % 2 === 0 ? 'Active' : 'Inactive';
  };

  const getClientStatusClass = (id) => {
    return id % 2 === 0 ? 'active' : 'inactive';
  };

  const getStatusIcon = (id) => {
    return id % 2 === 0 ? 
      <CheckCircle size={14} className="status-icon" /> : 
      <XCircle size={14} className="status-icon" />;
  };

  const getStatusClass = (id) => {
    return id % 2 === 0 ? 'status-active' : 'status-inactive';
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const stats = {
    total: clients.length,
    active: clients.filter((_, i) => i % 2 === 0).length,
    inactive: clients.filter((_, i) => i % 2 === 1).length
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
          <p className="loading-text">Loading clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="clients-dashboard">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <Users size={32} />
          </div>
          <div>
            <h1 className="header-title">Client Management</h1>
            <p className="header-subtitle">Manage your client relationships</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, phone, address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-wrapper">
            <Filter size={18} className="filter-icon" />
            <select 
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="ALL">All Clients</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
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
              setSelectedClient(null);
              setIsModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>New Client</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Clients</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card active">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Active</span>
            <span className="stat-value">{stats.active}</span>
          </div>
        </div>
        <div className="stat-card inactive">
          <div className="stat-icon">
            <XCircle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Inactive</span>
            <span className="stat-value">{stats.inactive}</span>
          </div>
        </div>
        <div className="stat-card revenue">
          <div className="stat-icon">
            <Award size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">This Month</span>
            <span className="stat-value">+{Math.floor(Math.random() * 10) + 1}</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchClients} className="retry-btn">
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Clients Grid */}
      <div className="clients-grid">
        {filteredClients.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <Users size={64} />
            </div>
            <h3>No Clients Found</h3>
            <p>Create your first client to get started</p>
            <button 
              className="empty-create-btn"
              onClick={() => {
                setSelectedClient(null);
                setIsModalOpen(true);
              }}
            >
              <Plus size={20} />
              Add Client
            </button>
          </div>
        ) : (
          filteredClients.map((client) => (
            <div key={client.id} className={`client-card ${expandedCards[client.id] ? 'expanded' : ''}`}>
              {/* Card Header */}
              <div className="card-header" onClick={() => toggleCard(client.id)}>
                <div className="client-info">
                  <div className="client-avatar">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <h3 className="client-name">{client.name}</h3>
                    <span className="client-id">ID: #{client.id}</span>
                  </div>
                </div>
                <div className="header-right">
                  <span className={`status-badge ${getStatusClass(client.id)}`}>
                    {getStatusIcon(client.id)}
                    {getClientStatus(client.id)}
                  </span>
                  <button className="expand-btn">
                    {expandedCards[client.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </button>
                </div>
              </div>

              {/* Card Preview */}
              <div className="card-preview">
                <div className="preview-item">
                  <Phone size={14} />
                  <span className="preview-label">Phone:</span>
                  <span className="preview-value">{client.phone}</span>
                </div>
                <div className="preview-item">
                  <MapPin size={14} />
                  <span className="preview-label">Address:</span>
                  <span className="preview-value">{client.address.substring(0, 30)}...</span>
                </div>
                <div className="preview-item">
                  <Package size={14} />
                  <span className="preview-label">Containers:</span>
                  <span className="preview-value">{Math.floor(Math.random() * 10) + 1}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedCards[client.id] && (
                <div className="card-details">
                  <div className="details-grid">
                    <div className="detail-item">
                      <Hash size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">ID</span>
                        <span className="detail-value">#{client.id}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Phone size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Phone</span>
                        <span className="detail-value">{client.phone}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <MapPin size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Address</span>
                        <span className="detail-value">{client.address}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Calendar size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Member Since</span>
                        <span className="detail-value">{new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Package size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Containers</span>
                        <span className="detail-value">{Math.floor(Math.random() * 10) + 1}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Truck size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Total RDVs</span>
                        <span className="detail-value">{Math.floor(Math.random() * 50) + 10}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewClient(client)}
                      title="View Details"
                    >
                      <Eye size={16} />
                      <span>View</span>
                    </button>
                    
                    <button 
                      className="action-btn edit"
                      onClick={() => {
                        setSelectedClient(client);
                        setIsModalOpen(true);
                      }}
                      title="Edit Client"
                    >
                      <Edit size={16} />
                      <span>Edit</span>
                    </button>
                    
                    <button 
                      className="action-btn delete"
                      onClick={() => handleDeleteClient(client.id)}
                      disabled={activeAction === 'delete'}
                      title="Delete Client"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                    
                    <div className="action-dropdown">
                      <button className="action-btn more" title="More Actions">
                        <MoreVertical size={16} />
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleExportClient(client)}>
                          <Download size={14} />
                          Export
                        </button>
                        <button onClick={() => handlePrintClient(client)}>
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
          setSelectedClient(null);
          setError('');
        }}
        title={selectedClient ? 'Edit Client' : 'Create New Client'}
      >
        <ErrorBoundary>
          <ClientForm
            onSubmit={selectedClient ? handleUpdateClient : handleCreateClient}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedClient(null);
              setError('');
            }}
            initialData={selectedClient}
          />
        </ErrorBoundary>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingClient(null);
        }}
        title="Client Details"
      >
        {viewingClient ? (
          <div className="client-details-modal">
            {/* Status Header */}
            <div className="details-status-header">
              <div className="status-icon-large">
                <Building2 size={48} />
              </div>
              <div className="status-info">
                <h2>{viewingClient.name}</h2>
                <span className={`status-badge-large ${getStatusClass(viewingClient.id)}`}>
                  {getStatusIcon(viewingClient.id)}
                  {getClientStatus(viewingClient.id)}
                </span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="details-sections">
              {/* Client Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <User size={18} />
                  Client Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">ID:</span>
                    <span className="details-value">#{viewingClient.id}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Name:</span>
                    <span className="details-value">{viewingClient.name}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Status:</span>
                    <span className={`status-badge-small ${getStatusClass(viewingClient.id)}`}>
                      {getStatusIcon(viewingClient.id)}
                      {getClientStatus(viewingClient.id)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Phone size={18} />
                  Contact Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Phone:</span>
                    <span className="details-value">{viewingClient.phone}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Email:</span>
                    <span className="details-value">{viewingClient.email || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <MapPin size={18} />
                  Address
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Address:</span>
                    <span className="details-value">{viewingClient.address}</span>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Activity size={18} />
                  Statistics
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Total RDVs:</span>
                    <span className="details-value">{Math.floor(Math.random() * 50) + 10}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Containers:</span>
                    <span className="details-value">{Math.floor(Math.random() * 10) + 1}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Member Since:</span>
                    <span className="details-value">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="details-actions">
              <button className="details-action-btn" onClick={() => handleExportClient(viewingClient)}>
                <Download size={16} />
                Export
              </button>
              <button className="details-action-btn" onClick={() => handlePrintClient(viewingClient)}>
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

export default ClientList;