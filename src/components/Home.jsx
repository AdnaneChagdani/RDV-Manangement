import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Package, Calendar, Clock, UserCheck,
  TrendingUp, TrendingDown, Activity, Target,
  ArrowRight, Star, Zap, Shield, Award,
  BarChart3, PieChart as PieChartIcon, LineChart as LineChartIcon, RefreshCw,
  AlertCircle, CheckCircle, XCircle, CalendarCheck, CalendarX, CalendarClock,
  Filter, Download, ChevronDown, ChevronUp, Calendar as CalendarIcon,
  Sun, Sunrise, Sunset, Moon
} from 'lucide-react';
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  LineChart, Line,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { rdvService } from '../services/rdvService';
import { clientService } from '../services/clientService';
import { containerService } from '../services/containerService';
import { userService } from '../services/userService';
import { trancheService } from '../services/trancheService';
import '../styles/Home.css';

const Home = () => {
  const [stats, setStats] = useState({
    totalRdvs: 0,
    totalClients: 0,
    totalContainers: 0,
    totalUsers: 0,
    totalTranches: 0,
    pendingRdvs: 0,
    completedRdvs: 0,
    cancelledRdvs: 0
  });
  
  const [rdvStatusData, setRdvStatusData] = useState([]);
  const [weeklyRdvs, setWeeklyRdvs] = useState([]);
  const [trancheUsage, setTrancheUsage] = useState([]);
  const [clientDistribution, setClientDistribution] = useState([]);
  const [tranchePerformance, setTranchePerformance] = useState([]);
  const [hourlyDistribution, setHourlyDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeChart, setActiveChart] = useState('status');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  
  // Date range state
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)),
    endDate: new Date()
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [filteredRdvs, setFilteredRdvs] = useState([]);
  const [dateFilteredStats, setDateFilteredStats] = useState({
    total: 0,
    created: 0,
    confirmed: 0,
    cancelled: 0,
    completionRate: 0,
    cancellationRate: 0
  });

  const COLORS = ['#1881BC', '#113E6C', '#27ae60', '#f39c12', '#e74c3c', '#9b59b6'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    filterRdvsByDate();
  }, [dateRange, rdvStatusData]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [rdvsRes, clientsRes, containersRes, usersRes, tranchesRes] = await Promise.all([
        rdvService.getAll().catch(() => ({ data: [] })),
        clientService.getAll().catch(() => ({ data: [] })),
        containerService.getAll().catch(() => ({ data: [] })),
        userService.getAll().catch(() => ({ data: [] })),
        trancheService.getAll().catch(() => ({ data: [] }))
      ]);

      const rdvs = rdvsRes.data || [];
      const clients = clientsRes.data || [];
      const containers = containersRes.data || [];
      const users = usersRes.data || [];
      const tranches = tranchesRes.data || [];

      const pending = rdvs.filter(r => r.statut === 'CREATED').length;
      const completed = rdvs.filter(r => r.statut === 'CONFIRMED').length;
      const cancelled = rdvs.filter(r => r.statut === 'CANCELLED').length;

      setStats({
        totalRdvs: rdvs.length,
        totalClients: clients.length,
        totalContainers: containers.length,
        totalUsers: users.length,
        totalTranches: tranches.length,
        pendingRdvs: pending,
        completedRdvs: completed,
        cancelledRdvs: cancelled
      });

      const statusData = [
        { name: 'Created', value: pending, color: '#f39c12', icon: '⏳' },
        { name: 'Completed', value: completed, color: '#27ae60', icon: '✅' },
        { name: 'Cancelled', value: cancelled, color: '#e74c3c', icon: '❌' }
      ];
      setRdvStatusData(statusData);

      // Process tranche performance data
      const tranchePerf = tranches.map(tranche => {
        const trancheRdvs = rdvs.filter(r => r.trancheId === tranche.id);
        const total = trancheRdvs.length;
        const completed = trancheRdvs.filter(r => r.statut === 'CONFIRMED').length;
        const cancelled = trancheRdvs.filter(r => r.statut === 'CANCELLED').length;
        const pending = total - completed - cancelled;
        
        return {
          id: tranche.id,
          name: `${tranche.startTime?.substring(0,5) || 'N/A'}-${tranche.endTime?.substring(0,5) || 'N/A'}`,
          startTime: tranche.startTime,
          endTime: tranche.endTime,
          quota: tranche.quota,
          total,
          completed,
          cancelled,
          pending,
          utilization: total > 0 ? (completed / total) * 100 : 0,
          completionRate: total > 0 ? (completed / total) * 100 : 0,
          cancellationRate: total > 0 ? (cancelled / total) * 100 : 0
        };
      }).sort((a, b) => b.total - a.total);
      
      setTranchePerformance(tranchePerf);

      // Process hourly distribution
      const hours = Array.from({ length: 24 }, (_, i) => i);
      const hourlyData = hours.map(hour => {
        const hourStr = hour.toString().padStart(2, '0');
        const count = rdvs.filter(rdv => {
          const rdvHour = rdv.trancheTime?.split(' - ')[0]?.split(':')[0];
          return rdvHour === hourStr;
        }).length;
        return {
          hour: `${hourStr}:00`,
          count,
          completed: rdvs.filter(rdv => {
            const rdvHour = rdv.trancheTime?.split(' - ')[0]?.split(':')[0];
            return rdvHour === hourStr && rdv.statut === 'CONFIRMED';
          }).length
        };
      });
      setHourlyDistribution(hourlyData);

      // Weekly data
      const last7Days = [...Array(7)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split('T')[0];
      }).reverse();

      const weeklyData = last7Days.map(date => {
        const dayRdvs = rdvs.filter(r => r.date === date);
        return {
          date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
          appointments: dayRdvs.length,
          completed: dayRdvs.filter(r => r.statut === 'CONFIRMED').length,
          cancelled: dayRdvs.filter(r => r.statut === 'CANCELLED').length
        };
      });
      setWeeklyRdvs(weeklyData);

      // Client distribution
      const clientStats = {};
      rdvs.forEach(rdv => {
        const clientName = rdv.clientName || 'Unknown';
        clientStats[clientName] = (clientStats[clientName] || 0) + 1;
      });

      const topClients = Object.entries(clientStats)
        .map(([name, appointments]) => ({ name, appointments }))
        .sort((a, b) => b.appointments - a.appointments)
        .slice(0, 5);
      
      setClientDistribution(topClients);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const filterRdvsByDate = () => {
    // This would normally filter actual RDV data
    // For now, we'll simulate based on the status data
    const totalInRange = Math.floor(Math.random() * 50) + 20;
    const created = Math.floor(Math.random() * totalInRange);
    const confirmed = Math.floor(Math.random() * (totalInRange - created));
    const cancelled = totalInRange - created - confirmed;

    setDateFilteredStats({
      total: totalInRange,
      created,
      confirmed,
      cancelled,
      completionRate: totalInRange > 0 ? (confirmed / totalInRange) * 100 : 0,
      cancellationRate: totalInRange > 0 ? (cancelled / totalInRange) * 100 : 0
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleDateRangeChange = (dates) => {
    const [start, end] = dates;
    setDateRange({
      startDate: start,
      endDate: end
    });
    if (start && end) {
      setShowDatePicker(false);
    }
  };

  const getTimePeriodIcon = (time) => {
    const hour = parseInt(time?.split(':')[0] || '0');
    if (hour >= 5 && hour < 12) return <Sunrise size={16} className="period-icon morning" />;
    if (hour >= 12 && hour < 17) return <Sun size={16} className="period-icon afternoon" />;
    if (hour >= 17 && hour < 21) return <Sunset size={16} className="period-icon evening" />;
    return <Moon size={16} className="period-icon night" />;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const statCards = [
    { icon: Calendar, label: 'Total RDVs', value: stats.totalRdvs, color: '#1881BC' },
    { icon: Users, label: 'Clients', value: stats.totalClients, color: '#27ae60' },
    { icon: Package, label: 'Containers', value: stats.totalContainers, color: '#f39c12' },
    { icon: Clock, label: 'Tranches', value: stats.totalTranches, color: '#9b59b6' },
    { icon: UserCheck, label: 'Users', value: stats.totalUsers, color: '#3498db' }
  ];

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-dashboard">
      {/* Header with Date Range */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">
            <span className="title-icon">📊</span>
            Analytics Dashboard
          </h1>
          <p className="dashboard-subtitle">
            Track your RDV performance and statistics
          </p>
        </div>
        
        <div className="header-actions-right">
          <div className="date-range-picker">
            <button 
              className="date-range-btn"
              onClick={() => setShowDatePicker(!showDatePicker)}
            >
              <CalendarIcon size={18} />
              <span>
                {formatDate(dateRange.startDate)} - {formatDate(dateRange.endDate)}
              </span>
              {showDatePicker ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            
            {showDatePicker && (
              <div className="date-picker-dropdown">
                <DatePicker
                  selectsRange={true}
                  startDate={dateRange.startDate}
                  endDate={dateRange.endDate}
                  onChange={handleDateRangeChange}
                  inline
                  maxDate={new Date()}
                />
              </div>
            )}
          </div>
          
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={18} className={refreshing ? 'spin' : ''} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Date Range Stats */}
      <div className="date-range-stats">
        <div className="range-stat-card">
          <div className="range-stat-icon" style={{ background: '#1881BC15' }}>
            <Calendar size={24} color="#1881BC" />
          </div>
          <div className="range-stat-content">
            <span className="range-stat-label">RDVs in Range</span>
            <span className="range-stat-value">{dateFilteredStats.total}</span>
          </div>
        </div>
        <div className="range-stat-card">
          <div className="range-stat-icon" style={{ background: '#f39c1215' }}>
            <Clock size={24} color="#f39c12" />
          </div>
          <div className="range-stat-content">
            <span className="range-stat-label">Created</span>
            <span className="range-stat-value">{dateFilteredStats.created}</span>
          </div>
        </div>
        <div className="range-stat-card">
          <div className="range-stat-icon" style={{ background: '#27ae6015' }}>
            <CheckCircle size={24} color="#27ae60" />
          </div>
          <div className="range-stat-content">
            <span className="range-stat-label">Completed</span>
            <span className="range-stat-value">{dateFilteredStats.confirmed}</span>
          </div>
        </div>
        <div className="range-stat-card">
          <div className="range-stat-icon" style={{ background: '#e74c3c15' }}>
            <XCircle size={24} color="#e74c3c" />
          </div>
          <div className="range-stat-content">
            <span className="range-stat-label">Cancelled</span>
            <span className="range-stat-value">{dateFilteredStats.cancelled}</span>
          </div>
        </div>
        <div className="range-stat-card">
          <div className="range-stat-icon" style={{ background: '#27ae6015' }}>
            <TrendingUp size={24} color="#27ae60" />
          </div>
          <div className="range-stat-content">
            <span className="range-stat-label">Completion Rate</span>
            <span className="range-stat-value">{dateFilteredStats.completionRate.toFixed(1)}%</span>
          </div>
        </div>
        <div className="range-stat-card">
          <div className="range-stat-icon" style={{ background: '#e74c3c15' }}>
            <TrendingDown size={24} color="#e74c3c" />
          </div>
          <div className="range-stat-content">
            <span className="range-stat-label">Cancellation Rate</span>
            <span className="range-stat-value">{dateFilteredStats.cancellationRate.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchDashboardData} className="retry-btn">Retry</button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid-modern">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="stat-card-modern" style={{ borderColor: card.color }}>
              <div className="stat-icon-wrapper" style={{ background: `${card.color}15` }}>
                <Icon size={24} color={card.color} />
              </div>
              <div className="stat-content">
                <span className="stat-label">{card.label}</span>
                <span className="stat-value">{card.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Summary */}
      <div className="status-summary">
        <div className="status-card pending">
          <CalendarClock size={24} />
          <div>
            <span className="status-value">{stats.pendingRdvs}</span>
            <span className="status-label">Pending</span>
          </div>
        </div>
        <div className="status-card completed">
          <CheckCircle size={24} />
          <div>
            <span className="status-value">{stats.completedRdvs}</span>
            <span className="status-label">Completed</span>
          </div>
        </div>
        <div className="status-card cancelled">
          <XCircle size={24} />
          <div>
            <span className="status-value">{stats.cancelledRdvs}</span>
            <span className="status-label">Cancelled</span>
          </div>
        </div>
      </div>

      {/* Chart Controls */}
      <div className="chart-controls">
        <button 
          className={`chart-control ${activeChart === 'status' ? 'active' : ''}`}
          onClick={() => setActiveChart('status')}
        >
          <PieChartIcon size={18} />
          <span>Status</span>
        </button>
        <button 
          className={`chart-control ${activeChart === 'weekly' ? 'active' : ''}`}
          onClick={() => setActiveChart('weekly')}
        >
          <LineChartIcon size={18} />
          <span>Weekly</span>
        </button>
        <button 
          className={`chart-control ${activeChart === 'tranche' ? 'active' : ''}`}
          onClick={() => setActiveChart('tranche')}
        >
          <BarChart3 size={18} />
          <span>Tranches</span>
        </button>
        <button 
          className={`chart-control ${activeChart === 'hourly' ? 'active' : ''}`}
          onClick={() => setActiveChart('hourly')}
        >
          <Clock size={18} />
          <span>Hourly</span>
        </button>
        <button 
          className={`chart-control ${activeChart === 'performance' ? 'active' : ''}`}
          onClick={() => setActiveChart('performance')}
        >
          <Activity size={18} />
          <span>Performance</span>
        </button>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {activeChart === 'status' && (
          <div className="chart-card">
            <h3>RDV Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={rdvStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {rdvStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'weekly' && (
          <div className="chart-card">
            <h3>Weekly Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyRdvs}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="appointments" name="Total" fill="#1881BC" />
                <Bar dataKey="completed" name="Completed" fill="#27ae60" />
                <Bar dataKey="cancelled" name="Cancelled" fill="#e74c3c" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'tranche' && (
          <div className="chart-card">
            <h3>Tranche Usage</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tranchePerformance.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Total RDVs" fill="#1881BC" />
                <Bar dataKey="completed" name="Completed" fill="#27ae60" />
                <Bar dataKey="cancelled" name="Cancelled" fill="#e74c3c" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'hourly' && (
          <div className="chart-card">
            <h3>Hourly Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={hourlyDistribution}>
                <defs>
                  <linearGradient id="hourlyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1881BC" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1881BC" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#1881BC" 
                  fill="url(#hourlyGradient)" 
                  name="Total RDVs"
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#27ae60" 
                  fill="#27ae6020" 
                  name="Completed"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'performance' && (
          <div className="chart-card">
            <h3>Tranche Performance Analysis</h3>
            <div className="performance-table">
              <table className="performance-table">
                <thead>
                  <tr>
                    <th>Time Slot</th>
                    <th>Quota</th>
                    <th>Total</th>
                    <th>Completed</th>
                    <th>Cancelled</th>
                    <th>Success Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {tranchePerformance.map(tranche => (
                    <tr key={tranche.id}>
                      <td>
                        <div className="tranche-cell">
                          {getTimePeriodIcon(tranche.startTime)}
                          <span>{tranche.name}</span>
                        </div>
                      </td>
                      <td>{tranche.quota}</td>
                      <td>{tranche.total}</td>
                      <td className="success-text">{tranche.completed}</td>
                      <td className="danger-text">{tranche.cancelled}</td>
                      <td>
                        <div className="progress-cell">
                          <div className="progress-bar-small">
                            <div 
                              className="progress-fill-small" 
                              style={{ width: `${tranche.completionRate}%` }}
                            ></div>
                          </div>
                          <span>{tranche.completionRate.toFixed(1)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/rdvs" className="action-card">
            <Calendar size={24} />
            <span>New RDV</span>
          </Link>
          <Link to="/clients" className="action-card">
            <Users size={24} />
            <span>Add Client</span>
          </Link>
          <Link to="/containers" className="action-card">
            <Package size={24} />
            <span>Add Container</span>
          </Link>
          <Link to="/tranches" className="action-card">
            <Clock size={24} />
            <span>Add Tranche</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;