import React, { useState, useEffect } from 'react';
import {
  Ban,
  Plus,
  RefreshCw,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  ChevronDown,
  ChevronRight,
  Filter,
  Search,
  FileText
} from 'lucide-react';
import { blockageService } from '../../services/blockageService';
import { trancheService } from '../../services/trancheService';
import Modal from '../common/Modal';
import BlockageForm from './BlockageForm';
import ErrorBoundary from '../ErrorBoundary';
import '../../styles/Blockages.css';

const BlockageList = () => {
  const [blockages, setBlockages] = useState([]);
  const [filteredBlockages, setFilteredBlockages] = useState([]);
  const [tranches, setTranches] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingBlockage, setViewingBlockage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterBlockages();
  }, [searchTerm, statusFilter, blockages]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching blockages and tranches...');
      
      const [blockagesRes, tranchesRes] = await Promise.all([
        blockageService.getAll(),
        trancheService.getAll()
      ]);
      
      console.log('Blockages fetched:', blockagesRes.data);
      console.log('Tranches fetched:', tranchesRes.data);
      
      setBlockages(blockagesRes.data || []);
      setFilteredBlockages(blockagesRes.data || []);
      setTranches(tranchesRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || 'Failed to load blockages');
    } finally {
      setLoading(false);
    }
  };

  const filterBlockages = () => {
    let filtered = [...blockages];
    
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(b => 
        b.trancheTime?.toLowerCase().includes(term) ||
        b.date?.toLowerCase().includes(term) ||
        b.reason?.toLowerCase().includes(term)
      );
    }
    
    
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(b => 
        statusFilter === 'ACTIVE' ? b.active : !b.active
      );
    }
    
    
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    setFilteredBlockages(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateBlockage = async (blockageData) => {
    try {
      setError('');
      console.log('Creating blockage with data:', blockageData);
      await blockageService.block(blockageData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Error creating blockage:', err);
      setError(err.response?.data?.message || 'Error blocking tranche');
    }
  };

  const handleUnblock = async (id) => {
    if (window.confirm('Are you sure you want to unblock this tranche?')) {
      try {
        setActiveAction('unblock');
        console.log('Unblocking blockage with id:', id);
        await blockageService.unblock(id);
        fetchData();
      } catch (err) {
        console.error('Error unblocking tranche:', err);
        setError(err.response?.data?.message || 'Error unblocking tranche');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleViewBlockage = (blockage) => {
    setViewingBlockage(blockage);
    setIsViewModalOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTrancheName = (trancheId) => {
    const tranche = tranches.find(t => t.id === trancheId);
    return tranche ? `${tranche.startTime?.substring(0,5)} - ${tranche.endTime?.substring(0,5)}` : 'Unknown Tranche';
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const stats = {
    total: blockages.length,
    active: blockages.filter(b => b.active).length,
    inactive: blockages.filter(b => !b.active).length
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
          <p className="loading-text">Loading blockages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="blockages-dashboard">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <Ban size={32} />
          </div>
          <div>
            <h1 className="header-title">Tranche Blockages</h1>
            <p className="header-subtitle">Manage blocked time slots</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by date, tranche or reason..."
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
              setIsModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>Block Tranche</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <Ban size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Blockages</span>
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
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchData} className="retry-btn">
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Blockages Grid */}
      <div className="blockages-grid">
        {filteredBlockages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <Ban size={64} />
            </div>
            <h3>No Blockages Found</h3>
            <p>Block a tranche to prevent appointments on specific dates</p>
            <button 
              className="empty-create-btn"
              onClick={() => {
                setIsModalOpen(true);
              }}
            >
              <Plus size={20} />
              Block Tranche
            </button>
          </div>
        ) : (
          filteredBlockages.map((blockage) => (
            <div key={blockage.id} className={`blockage-card ${expandedCards[blockage.id] ? 'expanded' : ''}`}>
              {/* Card Header */}
              <div className="card-header" onClick={() => toggleCard(blockage.id)}>
                <div className="blockage-info">
                  <div className="blockage-avatar">
                    <Ban size={24} />
                  </div>
                  <div>
                    <h3 className="blockage-title">
                      {getTrancheName(blockage.trancheId)}
                    </h3>
                    <span className="blockage-date">{formatDate(blockage.date)}</span>
                  </div>
                </div>
                <div className="header-right">
                  <span className={`status-badge ${blockage.active ? 'status-active' : 'status-inactive'}`}>
                    {blockage.active ? 'Active' : 'Inactive'}
                  </span>
                  <button className="expand-btn">
                    {expandedCards[blockage.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </button>
                </div>
              </div>

              {/* Card Preview */}
              <div className="card-preview">
                <div className="preview-item">
                  <Calendar size={14} />
                  <span className="preview-label">Date:</span>
                  <span className="preview-value">{formatDate(blockage.date)}</span>
                </div>
                <div className="preview-item">
                  <Clock size={14} />
                  <span className="preview-label">Tranche:</span>
                  <span className="preview-value">{blockage.trancheTime}</span>
                </div>
                <div className="preview-item" style={{ gridColumn: 'span 2' }}>
                  <FileText size={14} />
                  <span className="preview-label">Reason:</span>
                  <span className="preview-value">{blockage.reason || 'No reason provided'}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedCards[blockage.id] && (
                <div className="card-details">
                  <div className="details-grid">
                    <div className="detail-item">
                      <Calendar size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Date</span>
                        <span className="detail-value">{formatDate(blockage.date)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Tranche</span>
                        <span className="detail-value">{blockage.trancheTime}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Ban size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Status</span>
                        <span className="detail-value">
                          {blockage.active ? 'Blocked' : 'Unblocked'}
                        </span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <FileText size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Reason</span>
                        <span className="detail-value">{blockage.reason || 'No reason provided'}</span>
                      </div>
                    </div>
                    <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                      <span className="detail-label">ID</span>
                      <span className="detail-value">#{blockage.id}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewBlockage(blockage)}
                      title="View Details"
                    >
                      <Eye size={16} />
                      <span>View</span>
                    </button>
                    
                    {blockage.active && (
                      <button 
                        className="action-btn unblock"
                        onClick={() => handleUnblock(blockage.id)}
                        disabled={activeAction === 'unblock'}
                        title="Unblock Tranche"
                      >
                        <CheckCircle size={16} />
                        <span>Unblock</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setError('');
        }}
        title="Block Tranche"
      >
        <ErrorBoundary>
          <BlockageForm
            onSubmit={handleCreateBlockage}
            onCancel={() => {
              setIsModalOpen(false);
              setError('');
            }}
            tranches={tranches}
            existingBlockages={blockages}
          />
        </ErrorBoundary>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingBlockage(null);
        }}
        title="Blockage Details"
      >
        {viewingBlockage && (
          <div className="blockage-details-modal">
            <div className="details-status-header">
              <div className="status-icon-large">
                <Ban size={48} />
              </div>
              <div className="status-info">
                <h2>Blocked Tranche</h2>
                <span className={`status-badge-large ${viewingBlockage.active ? 'status-active' : 'status-inactive'}`}>
                  {viewingBlockage.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="details-sections">
              <div className="details-section">
                <h3 className="details-section-title">
                  <FileText size={18} />
                  Blockage Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">ID:</span>
                    <span className="details-value">#{viewingBlockage.id}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Date:</span>
                    <span className="details-value">{formatDate(viewingBlockage.date)}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Tranche:</span>
                    <span className="details-value">{viewingBlockage.trancheTime}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Reason:</span>
                    <span className="details-value">{viewingBlockage.reason || 'No reason provided'}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Status:</span>
                    <span className="details-value">
                      {viewingBlockage.active ? 'Active (Blocked)' : 'Inactive (Unblocked)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BlockageList;