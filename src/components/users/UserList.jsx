import React, { useState, useEffect } from 'react';
import { 
  Users as UsersIcon, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RefreshCw, 
  Filter,
  UserCircle,
  Shield,
  Building2,
  Eye,
  MoreVertical,
  Download,
  Printer,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Hash,
  Award,
  Star,
  Key,
  Lock,
  Unlock
} from 'lucide-react';
import { userService } from '../../services/userService';
import Modal from '../common/Modal';
import UserForm from './UserForm';
import ErrorBoundary from '../ErrorBoundary';
import '../../styles/Users.css';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, roleFilter, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching users...');
      const response = await userService.getAll();
      console.log('Users fetched:', response.data);
      setUsers(response.data || []);
      setFilteredUsers(response.data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(user => 
        user.username?.toLowerCase().includes(term) ||
        user.role?.toLowerCase().includes(term) ||
        user.clientName?.toLowerCase().includes(term)
      );
    }
    
    if (roleFilter !== 'ALL') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }
    
    setFilteredUsers(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateUser = async (userData) => {
    try {
      setError('');
      await userService.create(userData);
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      console.error('Error creating user:', err);
      setError(err.response?.data?.message || 'Error creating user');
    }
  };

  const handleUpdateUser = async (userData) => {
    try {
      setError('');
      await userService.update(selectedUser.id, userData);
      setIsModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err.response?.data?.message || 'Error updating user');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        setActiveAction('delete');
        await userService.delete(id);
        fetchUsers();
      } catch (err) {
        console.error('Error deleting user:', err);
        setError(err.response?.data?.message || 'Error deleting user');
      } finally {
        setActiveAction(null);
      }
    }
  };

  const handleViewUser = (user) => {
    console.log('Viewing user:', user);
    setViewingUser(user);
    setIsViewModalOpen(true);
  };

  const handleExportUser = (user) => {
    const data = `
╔══════════════════════════════════════════╗
║           USER #${user.id} - DETAILS            ║
╚══════════════════════════════════════════╝

👤 USER INFORMATION
────────────────────────────────────────────
ID: ${user.id}
Username: ${user.username}
Role: ${user.role?.replace('_', ' ')}

🏢 CLIENT ACCESS
────────────────────────────────────────────
Client: ${user.clientName || 'All Clients'}

🔑 PERMISSIONS
────────────────────────────────────────────
Access Level: ${user.role === 'ADMIN_PORT' ? 'Full Access' : 'Limited Access'}
Can Create RDVs: ${user.role === 'RESPONSABLE_TRANSPORTEURS' ? 'Yes' : 'No'}
Can Manage Users: ${user.role === 'ADMIN_PORT' ? 'Yes' : 'No'}

📊 ACCOUNT INFORMATION
────────────────────────────────────────────
Created: ${new Date().toLocaleDateString()}
Last Active: ${new Date().toLocaleDateString()}

════════════════════════════════════════════
Generated on: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `User_${user.username}_${user.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintUser = (user) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>User #${user.id} - ${user.username}</title>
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
              border-bottom: 3px solid #3498db;
            }
            .header-icon {
              width: 64px;
              height: 64px;
              background: linear-gradient(135deg, #3498db15, #2980b915);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 32px;
            }
            .header-title h1 {
              color: #3498db;
              font-size: 28px;
              margin-bottom: 4px;
            }
            .role-badge {
              display: inline-block;
              padding: 6px 16px;
              border-radius: 30px;
              font-size: 14px;
              font-weight: 600;
            }
            .role-admin { background: #dbeafe; color: #2563eb; }
            .role-manager { background: #fef3c7; color: #d97706; }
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
              color: #3498db;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #3498db;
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
            .permission-badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 600;
            }
            .permission-allowed { background: #d1fae5; color: #059669; }
            .permission-denied { background: #fee2e2; color: #dc2626; }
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
              <div class="header-icon">👤</div>
              <div class="header-title">
                <h1>${user.username}</h1>
                <span class="role-badge role-${user.role === 'ADMIN_PORT' ? 'admin' : 'manager'}">
                  ${user.role?.replace('_', ' ')}
                </span>
              </div>
            </div>
            
            <div class="grid">
              <div class="section">
                <div class="section-title">
                  <span>👤</span>
                  User Information
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">#${user.id}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Username:</span>
                  <span class="info-value">${user.username}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>🏢</span>
                  Client Access
                </div>
                <div class="info-row">
                  <span class="info-label">Client:</span>
                  <span class="info-value">${user.clientName || 'All Clients'}</span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>🔑</span>
                  Permissions
                </div>
                <div class="info-row">
                  <span class="info-label">Access Level:</span>
                  <span class="info-value">${user.role === 'ADMIN_PORT' ? 'Full Access' : 'Limited Access'}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Create RDVs:</span>
                  <span class="info-value">
                    <span class="permission-badge ${user.role === 'RESPONSABLE_TRANSPORTEURS' ? 'permission-allowed' : 'permission-denied'}">
                      ${user.role === 'RESPONSABLE_TRANSPORTEURS' ? '✓ Allowed' : '✗ Denied'}
                    </span>
                  </span>
                </div>
                <div class="info-row">
                  <span class="info-label">Manage Users:</span>
                  <span class="info-value">
                    <span class="permission-badge ${user.role === 'ADMIN_PORT' ? 'permission-allowed' : 'permission-denied'}">
                      ${user.role === 'ADMIN_PORT' ? '✓ Allowed' : '✗ Denied'}
                    </span>
                  </span>
                </div>
              </div>

              <div class="section">
                <div class="section-title">
                  <span>📊</span>
                  Account Information
                </div>
                <div class="info-row">
                  <span class="info-label">Created:</span>
                  <span class="info-value">${new Date().toLocaleDateString()}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Last Active:</span>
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

  const getRoleIcon = (role) => {
    switch(role) {
      case 'ADMIN_PORT': return <Shield size={16} className="role-icon admin" />;
      case 'RESPONSABLE_TRANSPORTEURS': return <Building2 size={16} className="role-icon manager" />;
      default: return <UserCircle size={16} />;
    }
  };

  const getRoleClass = (role) => {
    switch(role) {
      case 'ADMIN_PORT': return 'role-badge admin';
      case 'RESPONSABLE_TRANSPORTEURS': return 'role-badge manager';
      default: return 'role-badge';
    }
  };

  const getRoleDisplay = (role) => {
    switch(role) {
      case 'ADMIN_PORT': return 'Admin Port';
      case 'RESPONSABLE_TRANSPORTEURS': return 'Transport Manager';
      default: return role;
    }
  };

  const toggleCard = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === 'ADMIN_PORT').length,
    managers: users.filter(u => u.role === 'RESPONSABLE_TRANSPORTEURS').length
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
          <p className="loading-text">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="users-dashboard">
      {/* Header */}
      <div className="dashboard-header-modern">
        <div className="header-left">
          <div className="header-icon-wrapper">
            <UsersIcon size={32} />
          </div>
          <div>
            <h1 className="header-title">User Management</h1>
            <p className="header-subtitle">Manage system users and permissions</p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by username, role, client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-wrapper">
            <Filter size={18} className="filter-icon" />
            <select 
              className="filter-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN_PORT">Admin Port</option>
              <option value="RESPONSABLE_TRANSPORTEURS">Transport Manager</option>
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
              setSelectedUser(null);
              setIsModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>New User</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">
            <UsersIcon size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Users</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card admins">
          <div className="stat-icon">
            <Shield size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Admins</span>
            <span className="stat-value">{stats.admins}</span>
          </div>
        </div>
        <div className="stat-card managers">
          <div className="stat-icon">
            <Building2 size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Managers</span>
            <span className="stat-value">{stats.managers}</span>
          </div>
        </div>
        <div className="stat-card active">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Active</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchUsers} className="retry-btn">
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Users Grid */}
      <div className="users-grid">
        {filteredUsers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrapper">
              <UsersIcon size={64} />
            </div>
            <h3>No Users Found</h3>
            <p>Create your first user to get started</p>
            <button 
              className="empty-create-btn"
              onClick={() => {
                setSelectedUser(null);
                setIsModalOpen(true);
              }}
            >
              <Plus size={20} />
              Add User
            </button>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className={`user-card ${expandedCards[user.id] ? 'expanded' : ''}`}>
              {/* Card Header */}
              <div className="card-header" onClick={() => toggleCard(user.id)}>
                <div className="user-info">
                  <div className="user-avatar">
                    <UserCircle size={24} />
                  </div>
                  <div>
                    <h3 className="user-name">{user.username}</h3>
                    <span className={getRoleClass(user.role)}>
                      {getRoleIcon(user.role)}
                      {getRoleDisplay(user.role)}
                    </span>
                  </div>
                </div>
                <div className="header-right">
                  <span className="client-badge-small">
                    <Building2 size={12} />
                    {user.clientName || 'All'}
                  </span>
                  <button className="expand-btn">
                    {expandedCards[user.id] ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </button>
                </div>
              </div>

              {/* Card Preview */}
              <div className="card-preview">
                <div className="preview-item">
                  <Building2 size={14} />
                  <span className="preview-label">Client:</span>
                  <span className="preview-value">{user.clientName || 'All Clients'}</span>
                </div>
                <div className="preview-item">
                  <Key size={14} />
                  <span className="preview-label">Access:</span>
                  <span className="preview-value">{user.role === 'ADMIN_PORT' ? 'Full' : 'Limited'}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedCards[user.id] && (
                <div className="card-details">
                  <div className="details-grid">
                    <div className="detail-item">
                      <Hash size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">ID</span>
                        <span className="detail-value">#{user.id}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <UserCircle size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Username</span>
                        <span className="detail-value">{user.username}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Shield size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Role</span>
                        <span className="detail-value">{getRoleDisplay(user.role)}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Building2 size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Client</span>
                        <span className="detail-value">{user.clientName || 'All Clients'}</span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Lock size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Permissions</span>
                        <span className="detail-value">
                          {user.role === 'ADMIN_PORT' ? 'Full Access' : 'Limited'}
                        </span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Calendar size={14} className="detail-icon" />
                      <div>
                        <span className="detail-label">Created</span>
                        <span className="detail-value">{new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="card-actions">
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewUser(user)}
                      title="View Details"
                    >
                      <Eye size={16} />
                      <span>View</span>
                    </button>
                    
                    <button 
                      className="action-btn edit"
                      onClick={() => {
                        setSelectedUser(user);
                        setIsModalOpen(true);
                      }}
                      title="Edit User"
                    >
                      <Edit size={16} />
                      <span>Edit</span>
                    </button>
                    
                    <button 
                      className="action-btn delete"
                      onClick={() => handleDeleteUser(user.id)}
                      disabled={activeAction === 'delete'}
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                    
                    <div className="action-dropdown">
                      <button className="action-btn more" title="More Actions">
                        <MoreVertical size={16} />
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleExportUser(user)}>
                          <Download size={14} />
                          Export
                        </button>
                        <button onClick={() => handlePrintUser(user)}>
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
          setSelectedUser(null);
          setError('');
        }}
        title={selectedUser ? 'Edit User' : 'Create New User'}
      >
        <ErrorBoundary>
          <UserForm
            onSubmit={selectedUser ? handleUpdateUser : handleCreateUser}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedUser(null);
              setError('');
            }}
            initialData={selectedUser}
          />
        </ErrorBoundary>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingUser(null);
        }}
        title="User Details"
      >
        {viewingUser ? (
          <div className="user-details-modal">
            {/* Status Header */}
            <div className="details-status-header">
              <div className="status-icon-large">
                <UserCircle size={48} />
              </div>
              <div className="status-info">
                <h2>{viewingUser.username}</h2>
                <span className={getRoleClass(viewingUser.role)} style={{ fontSize: '16px', padding: '8px 24px' }}>
                  {getRoleIcon(viewingUser.role)}
                  {getRoleDisplay(viewingUser.role)}
                </span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="details-sections">
              {/* User Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <UserCircle size={18} />
                  User Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">ID:</span>
                    <span className="details-value">#{viewingUser.id}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Username:</span>
                    <span className="details-value">{viewingUser.username}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Role:</span>
                    <span className="details-value">{getRoleDisplay(viewingUser.role)}</span>
                  </div>
                </div>
              </div>

              {/* Client Access */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Building2 size={18} />
                  Client Access
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Client:</span>
                    <span className="details-value">{viewingUser.clientName || 'All Clients'}</span>
                  </div>
                </div>
              </div>

              {/* Permissions */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Key size={18} />
                  Permissions
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Access Level:</span>
                    <span className="details-value">
                      {viewingUser.role === 'ADMIN_PORT' ? 'Full Access' : 'Limited Access'}
                    </span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Create RDVs:</span>
                    <span className="details-value">
                      {viewingUser.role === 'RESPONSABLE_TRANSPORTEURS' ? '✓ Allowed' : '✗ Denied'}
                    </span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Manage Users:</span>
                    <span className="details-value">
                      {viewingUser.role === 'ADMIN_PORT' ? '✓ Allowed' : '✗ Denied'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div className="details-section">
                <h3 className="details-section-title">
                  <Calendar size={18} />
                  Account Information
                </h3>
                <div className="details-content">
                  <div className="details-row">
                    <span className="details-label">Created:</span>
                    <span className="details-value">{new Date().toLocaleDateString()}</span>
                  </div>
                  <div className="details-row">
                    <span className="details-label">Last Active:</span>
                    <span className="details-value">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="details-actions">
              <button className="details-action-btn" onClick={() => handleExportUser(viewingUser)}>
                <Download size={16} />
                Export
              </button>
              <button className="details-action-btn" onClick={() => handlePrintUser(viewingUser)}>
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

export default UserList;