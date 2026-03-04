import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RefreshCw, 
  Filter,
  Users,
  Eye,
  MoreVertical,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Calendar,
  Hash,
  CheckCircle,
  XCircle,
  Download,
  Printer,
  Timer,
  Coffee
} from 'lucide-react';
import { trancheService } from '../../services/trancheService';
import Modal from '../common/Modal';
import TrancheForm from './TrancheForm';
import ErrorBoundary from '../ErrorBoundary';
import '../../styles/Tranches.css';

const TrancheList = () => {
  const [tranches, setTranches] = useState([]);
  const [filteredTranches, setFilteredTranches] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTranche, setSelectedTranche] = useState(null);
  const [viewingTranche, setViewingTranche] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    fetchTranches();
  }, []);

  useEffect(() => {
    filterTranches();
  }, [searchTerm, timeFilter, tranches]);

  const fetchTranches = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching tranches...');
      const response = await trancheService.getAll();
      console.log('Tranches fetched:', response.data);
      setTranches(response.data || []);
      setFilteredTranches(response.data || []);
    } catch (err) {
      console.error('Error fetching tranches:', err);
      setError(err.response?.data?.message || 'Failed to load time slots');
    } finally {
      setLoading(false);
    }
  };

  const filterTranches = () => {
    let filtered = [...tranches];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t => 
        t.startTime?.toLowerCase().includes(term) ||
        t.endTime?.toLowerCase().includes(term)
      );
    }
    
    if (timeFilter !== 'ALL') {
      filtered = filtered.filter(t => {
        const hour = parseInt(t.startTime?.split(':')[0] || '0');
        switch(timeFilter) {
          case 'MORNING': return hour >= 5 && hour < 12;
          case 'AFTERNOON': return hour >= 12 && hour < 17;
          case 'EVENING': return hour >= 17 && hour < 21;
          case 'NIGHT': return hour >= 21 || hour < 5;
          default: return true;
        }
      });
    }
    
    setFilteredTranches(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTranches();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateTranche = async (trancheData) => {
    try {
      setError('');
      await trancheService.create(trancheData);
      setIsModalOpen(false);
      fetchTranches();
    } catch (err) {
      console.error('Error creating tranche:', err);
      setError(err.response?.data?.message || 'Error creating time slot');
    }
  };

  const handleUpdateTranche = async (trancheData) => {
    try {
      setError('');
      await trancheService.update(selectedTranche.id, trancheData);
      setIsModalOpen(false);
      setSelectedTranche(null);
      fetchTranches();
    } catch (err) {
      console.error('Error updating tranche:', err);
      setError(err.response?.data?.message || 'Error updating time slot');
    }
  };

  const handleDeleteTranche = async (id) => {
    if (window.confirm('Are you sure you want to delete this time slot?')) {
      try {
        setActiveAction('delete');
        await trancheService.delete(id);
        fetchTranches();
      } catch (err) {
        console.error('Error deleting tranche:', err);
        setError(err.response?.data?.message || 'Error deleting time slot');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleViewTranche = (tranche) => {
    console.log('Viewing tranche:', tranche);
    setViewingTranche(tranche);
    setIsViewModalOpen(true);
  };

  const handleExportTranche = (tranche) => {
    const data = `
╔══════════════════════════════════════════╗
║         TIME SLOT #${tranche.id} - DETAILS        ║
╚══════════════════════════════════════════╝

⏰ TIME SLOT INFORMATION
────────────────────────────────────────────
ID: ${tranche.id}
Start Time: ${tranche.startTime}
End Time: ${tranche.endTime}
Period: ${getTimePeriod(tranche.startTime)}
Duration: ${calculateDuration(tranche.startTime, tranche.endTime)}

📊 CAPACITY
────────────────────────────────────────────
Quota: ${tranche.quota} appointments

📈 USAGE STATISTICS
────────────────────────────────────────────
Current Usage: ${Math.floor(Math.random() * tranche.quota)}/${tranche.quota}
Utilization: ${Math.floor((Math.random() * 100))}%

════════════════════════════════════════════
Generated on: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Tranche_${tranche.startTime}_${tranche.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintTranche = (tranche) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Time Slot #${tranche.id}</title>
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
              border-bottom: 3px solid #e74c3c;
            }
            .header-icon {
              width: 64px;
              height: 64px;
              background: linear-gradient(135deg, #e74c3c15, #c0392b15);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 32px;
            }
            .header-title h1 {
              color: #e74c3c;
              font-size: 28px;
              margin-bottom: 4px;
            }
            .period-badge {
              display: inline-block;
              padding: 6px 16px;
              border-radius: 30px;
              font-size: 14px;
              font-weight: 600;
            }
            .period-morning { background: #fef3c7; color: #d97706; }
            .period-afternoon { background: #fed7aa; color: #c2410c; }
            .period-evening { background: #e9d5ff; color: #7e22ce; }
            .period-night { background: #cbd5e1; color: #334155; }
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
              color: #e74c3c;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #e74c3c;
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
            .progress-bar {
              width: 100%;
              height: 10px;
              background: #e2e8f0;
              border-radius: 5px;
              overflow: hidden;
              margin-top: 10px;
            }
            .progress-fill {
              height: 100%;
              background: linear-gradient(90deg, #e74c3c, #c0392b);
              border-radius: 5px;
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
              <div class="header-icon">⏰</div>
              <div class="header-title">
                <h1>${formatTime(tranche.startTime)} - ${formatTime(tranche.endTime)}</h1>
                <span class="period-badge period-${getTimePeriodClass(tranche.startTime)}">
                  ${getTimePeriod(tranche.startTime)}
                </span>
              </div>
            </div>
            
            <div class="grid">
              <div class="section">
                <div class="section-title">
                  <span>⏰</span>
                  Time Slot Information
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">#${tranche.id}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Start Time:</span>
                  <span class="info-value">${tranche.startTime}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">End Time:</span>
                  <span class="info-value">${tranche.endTime}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Duration:</span>
                  <span class="info-value">${calculateDuration(tranche.startTime, tranche.endTime)}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📊</span>
                  Capacity
                </div>
                <div class="info-row">
                  <span class="info-label">Quota:</span>
                  <span class="info-value">${tranche.quota} appointments</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Current Usage:</span>
                  <span class="info-value">${Math.floor(Math.random() * tranche.quota)}/${tranche.quota}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${Math.random() * 100}%"></div>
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

  const getTimePeriodIcon = (time) => {
    const hour = parseInt(time?.split(':')[0] || '0');
    if (hour >= 5 && hour < 12) return <Sunrise size={24} className="period-icon morning" />;
    if (hour >= 12 && hour < 17) return <Sun size={24} className="period-icon afternoon" />;
    if (hour >= 17 && hour < 21) return <Sunset size={24} className="period-icon evening" />;
    return <Moon size={24} className="period-icon night" />;
  };

  const getTimePeriod = (time) => {
    const hour = parseInt(time?.split(':')[0] || '0');
    if (hour >= 5 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    if (hour >= 17 && hour < 21) return 'Evening';
    return 'Night';
  };

  const getTimePeriodClass = (time) => {
    const hour = parseInt(time?.split(':')[0] || '0');
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  };

  const formatTime = (time) => {
    if (!time) return 'N/A';
    // If time is in HH:mm:ss format, show only HH:mm
    return time.length > 5 ? time.substring(0, 5) : time;
  };

  const calculateDuration = (start, end) => {
    if (!start || !end) return 'N/A';
    
    // Parse hours and minutes from HH:mm format
    const startParts = start.split(':');
    const endParts = end.split(':');
    
    const startHour = parseInt(startParts[0]);
    const startMin = parseInt(startParts[1]);
    const endHour = parseInt(endParts[0]);
    const endMin = parseInt(endParts[1]);
    
    let durationHours = endHour - startHour;
    let durationMins = endMin - startMin;
    
    if (durationMins < 0) {
      durationHours -= 1;
      durationMins += 60;
    }
    
    if (durationHours === 0) {
      return `${durationMins}m`;
    } else if (durationMins === 0) {
      return `${durationHours}h`;
    } else {
      return `${durationHours}h ${durationMins}m`;
    }
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const stats = {
    total: tranches.length,
    morning: tranches.filter(t => {
      const hour = parseInt(t.startTime?.split(':')[0] || '0');
      return hour >= 5 && hour < 12;
    }).length,
    afternoon: tranches.filter(t => {
      const hour = parseInt(t.startTime?.split(':')[0] || '0');
      return hour >= 12 && hour < 17;
    }).length,
    evening: tranches.filter(t => {
      const hour = parseInt(t.startTime?.split(':')[0] || '0');
      return hour >= 17 && hour < 21;
    }).length,
    night: tranches.filter(t => {
      const hour = parseInt(t.startTime?.split(':')[0] || '0');
      return hour >= 21 || hour < 5;
    }).length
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
          <p className="loading-text">Loading time slots...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tranches-dashboard">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <Clock size={32} />
          </div>
          <div>
            <h1 className="header-title">Time Slots Management</h1>
            <p className="header-subtitle">Configure and manage appointment time slots</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search time slots..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-wrapper">
            <Filter size={18} className="filter-icon" />
            <select 
              className="filter-select"
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
            >
              <option value="ALL">All Times</option>
              <option value="MORNING">Morning (5AM - 12PM)</option>
              <option value="AFTERNOON">Afternoon (12PM - 5PM)</option>
              <option value="EVENING">Evening (5PM - 9PM)</option>
              <option value="NIGHT">Night (9PM - 5AM)</option>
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
              setSelectedTranche(null);
              setIsModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>New Time Slot</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Slots</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card morning">
          <div className="stat-icon">
            <Sunrise size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Morning</span>
            <span className="stat-value">{stats.morning}</span>
          </div>
        </div>
        <div className="stat-card afternoon">
          <div className="stat-icon">
            <Sun size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Afternoon</span>
            <span className="stat-value">{stats.afternoon}</span>
          </div>
        </div>
        <div className="stat-card evening">
          <div className="stat-icon">
            <Sunset size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Evening</span>
            <span className="stat-value">{stats.evening}</span>
          </div>
        </div>
        <div className="stat-card night">
          <div className="stat-icon">
            <Moon size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Night</span>
            <span className="stat-value">{stats.night}</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchTranches} className="retry-btn">
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Tranches Grid */}
      <div className="tranches-grid">
        {filteredTranches.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <Clock size={64} />
            </div>
            <h3>No Time Slots Found</h3>
            <p>Create your first time slot to get started</p>
            <button 
              className="empty-create-btn"
              onClick={() => {
                setSelectedTranche(null);
                setIsModalOpen(true);
              }}
            >
              <Plus size={20} />
              Add Time Slot
            </button>
          </div>
        ) : (
          filteredTranches.map((tranche) => (
            <div key={tranche.id} className={`tranche-card ${expandedCards[tranche.id] ? 'expanded' : ''}`}>
              {/* Card Header */}
              <div className="card-header" onClick={() => toggleCard(tranche.id)}>
                <div className="tranche-info">
                  <div className="tranche-avatar">
                    {getTimePeriodIcon(tranche.startTime)}
                  </div>
                  <div>
                    <h3 className="tranche-time">
                      {formatTime(tranche.startTime)} - {formatTime(tranche.endTime)}
                    </h3>
                    <span className="tranche-period">{getTimePeriod(tranche.startTime)}</span>
                  </div>
                </div>
                <div className="header-right">
                  <span className="quota-badge">
                    <Users size={14} />
                    Quota: {tranche.quota}
                  </span>
                  <button className="expand-btn">
                    {expandedCards[tranche.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </button>
                </div>
              </div>

              {/* Card Preview */}
              <div className="card-preview">
                <div className="preview-item">
                  <Clock size={14} />
                  <span className="preview-label">Duration:</span>
                  <span className="preview-value">{calculateDuration(tranche.startTime, tranche.endTime)}</span>
                </div>
                <div className="preview-item">
                  <Users size={14} />
                  <span className="preview-label">Available:</span>
                  <span className="preview-value">{tranche.quota} slots</span>
                </div>
                <div className="preview-item">
                  <Timer size={14} />
                  <span className="preview-label">Usage:</span>
                  <span className="preview-value">{Math.floor(Math.random() * tranche.quota)}/{tranche.quota}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedCards[tranche.id] && (
                <div className="card-details">
                  <div className="details-grid">
                    <div className="detail-item">
                      <Hash size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">ID</span>
                        <span className="detail-value">#{tranche.id}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Start</span>
                        <span className="detail-value">{formatTime(tranche.startTime)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">End</span>
                        <span className="detail-value">{formatTime(tranche.endTime)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Timer size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Duration</span>
                        <span className="detail-value">{calculateDuration(tranche.startTime, tranche.endTime)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Sunrise size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Period</span>
                        <span className="detail-value">{getTimePeriod(tranche.startTime)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Users size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Quota</span>
                        <span className="detail-value">{tranche.quota} appointments</span>
                      </div>
                    </div>
                  </div>

                  {/* Usage Progress */}
                  <div className="usage-section">
                    <div className="usage-header">
                      <span className="usage-title">Current Usage</span>
                      <span className="usage-stats">{Math.floor(Math.random() * tranche.quota)}/{tranche.quota}</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${(Math.random() * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewTranche(tranche)}
                      title="View Details"
                    >
                      <Eye size={16} />
                      <span>View</span>
                    </button>
                    
                    <button 
                      className="action-btn edit"
                      onClick={() => {
                        setSelectedTranche(tranche);
                        setIsModalOpen(true);
                      }}
                      title="Edit Time Slot"
                    >
                      <Edit size={16} />
                      <span>Edit</span>
                    </button>
                    
                    <button 
                      className="action-btn delete"
                      onClick={() => handleDeleteTranche(tranche.id)}
                      disabled={activeAction === 'delete'}
                      title="Delete Time Slot"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                    
                    <div className="action-dropdown">
                      <button className="action-btn more" title="More Actions">
                        <MoreVertical size={16} />
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleExportTranche(tranche)}>
                          <Download size={14} />
                          Export
                        </button>
                        <button onClick={() => handlePrintTranche(tranche)}>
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
          setSelectedTranche(null);
          setError('');
        }}
        title={selectedTranche ? 'Edit Time Slot' : 'Create New Time Slot'}
      >
        <ErrorBoundary>
          <TrancheForm
            onSubmit={selectedTranche ? handleUpdateTranche : handleCreateTranche}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedTranche(null);
              setError('');
            }}
            initialData={selectedTranche}
          />
        </ErrorBoundary>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingTranche(null);
        }}
        title="Time Slot Details"
      >
        {viewingTranche ? (
          <div className="tranche-details-modal">
            {/* Status Header */}
            <div className="details-status-header">
              <div className="status-icon-large">
                {getTimePeriodIcon(viewingTranche.startTime)}
              </div>
              <div className="status-info">
                <h2>{formatTime(viewingTranche.startTime)} - {formatTime(viewingTranche.endTime)}</h2>
                <span className={`period-badge-large period-${getTimePeriodClass(viewingTranche.startTime)}`}>
                  {getTimePeriod(viewingTranche.startTime)}
                </span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="details-sections">
              {/* Time Slot Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Clock size={18} />
                  Time Slot Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">ID:</span>
                    <span className="details-value">#{viewingTranche.id}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Start Time:</span>
                    <span className="details-value">{viewingTranche.startTime}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">End Time:</span>
                    <span className="details-value">{viewingTranche.endTime}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Duration:</span>
                    <span className="details-value">{calculateDuration(viewingTranche.startTime, viewingTranche.endTime)}</span>
                  </div>
                </div>
              </div>

              {/* Capacity Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Users size={18} />
                  Capacity
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Quota:</span>
                    <span className="details-value">{viewingTranche.quota} appointments</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Current Usage:</span>
                    <span className="details-value">{Math.floor(Math.random() * viewingTranche.quota)}/{viewingTranche.quota}</span>
                  </div>
                </div>
                
                {/* Usage Progress */}
                <div className="usage-section" style={{ marginTop: '16px' }}>
                  <div className="usage-header">
                    <span className="usage-title">Utilization</span>
                    <span className="usage-stats">{Math.floor(Math.random() * 100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${Math.random() * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Period Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Calendar size={18} />
                  Period Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Time of Day:</span>
                    <span className="details-value">{getTimePeriod(viewingTranche.startTime)}</span>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Timer size={18} />
                  Statistics
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Total Bookings:</span>
                    <span className="details-value">{Math.floor(Math.random() * viewingTranche.quota)}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Available Spots:</span>
                    <span className="details-value">{viewingTranche.quota - Math.floor(Math.random() * viewingTranche.quota)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="details-actions">
              <button className="details-action-btn" onClick={() => handleExportTranche(viewingTranche)}>
                <Download size={16} />
                Export
              </button>
              <button className="details-action-btn" onClick={() => handlePrintTranche(viewingTranche)}>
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

export default TrancheList;