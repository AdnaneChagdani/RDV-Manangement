import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Package, Calendar, Clock, UserCheck,
  TrendingUp, Activity, Target,
  ArrowRight, Zap, Shield, Award,
  BarChart3, PieChart, LineChart, RefreshCw,
  AlertCircle, CheckCircle, XCircle, CalendarCheck,
  CalendarX, CalendarClock, ChevronLeft, ChevronRight,
  Download, Filter, Bell, Settings,
  Moon, Sun, Maximize2, Minimize2,
  Globe, Mail, Phone, MapPin,
  Percent, Hash, Flag, Heart, ThumbsUp,
  MessageCircle, Share2, Bookmark, AlertTriangle,
  Info, HelpCircle, ExternalLink, Sliders,
  Compass, Star, CalendarRange
} from 'lucide-react';
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart as RePieChart, Pie, Cell,
  LineChart as ReLineChart, Line,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { rdvService } from '../services/rdvService';
import { clientService } from '../services/clientService';
import { containerService } from '../services/containerService';
import { userService } from '../services/userService';
import { trancheService } from '../services/trancheService';
import { blockageService } from '../services/blockageService';
import DateRangePicker from './common/DateRangePicker';
import '../styles/Home.css';

const Home = () => {
  // Date range state
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    period: '30days' // 'today', 'week', 'month', '30days', 'custom'
  });

  const [stats, setStats] = useState({
    totalRdvs: 0,
    totalClients: 0,
    totalContainers: 0,
    totalUsers: 0,
    totalTranches: 0,
    pendingRdvs: 0,
    completedRdvs: 0,
    cancelledRdvs: 0,
    activeBlockages: 0,
    conversionRate: 0,
    averageDaily: 0,
    peakHour: '',
    busiestDay: ''
  });
  
  const [rdvStatusData, setRdvStatusData] = useState([]);
  const [dailyBreakdown, setDailyBreakdown] = useState([]);
  const [weeklyRdvs, setWeeklyRdvs] = useState([]);
  const [monthlyRdvs, setMonthlyRdvs] = useState([]);
  const [trancheUsage, setTrancheUsage] = useState([]);
  const [clientDistribution, setClientDistribution] = useState([]);
  const [hourlyDistribution, setHourlyDistribution] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeChart, setActiveChart] = useState('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const COLORS = {
    primary: '#1881BC',
    secondary: '#113E6C',
    success: '#27ae60',
    warning: '#f39c12',
    danger: '#e74c3c',
    info: '#3498db',
    purple: '#9b59b6',
    orange: '#e67e22'
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => {
      clearInterval(timeInterval);
    };
  }, [dateRange.startDate, dateRange.endDate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching dashboard data for period:', dateRange.period);
      console.log('Date range:', dateRange.startDate, 'to', dateRange.endDate);
      
      // Fetch ALL real data from backend services
      const [rdvsRes, clientsRes, containersRes, usersRes, tranchesRes, blockagesRes] = await Promise.all([
        rdvService.getAll().catch(err => {
          console.error('Error fetching RDVs:', err);
          return { data: [] };
        }),
        clientService.getAll().catch(err => {
          console.error('Error fetching clients:', err);
          return { data: [] };
        }),
        containerService.getAll().catch(err => {
          console.error('Error fetching containers:', err);
          return { data: [] };
        }),
        userService.getAll().catch(err => {
          console.error('Error fetching users:', err);
          return { data: [] };
        }),
        trancheService.getAll().catch(err => {
          console.error('Error fetching tranches:', err);
          return { data: [] };
        }),
        blockageService.getAll().catch(err => {
          console.error('Error fetching blockages:', err);
          return { data: [] };
        })
      ]);

      // Extract REAL data from responses
      const allRdvs = rdvsRes.data || [];
      const clients = clientsRes.data || [];
      const containers = containersRes.data || [];
      const users = usersRes.data || [];
      const tranches = tranchesRes.data || [];
      const blockages = blockagesRes.data || [];

      // Filter RDVs by date range
      const startDateTime = new Date(dateRange.startDate).setHours(0, 0, 0, 0);
      const endDateTime = new Date(dateRange.endDate).setHours(23, 59, 59, 999);
      
      const rdvs = allRdvs.filter(rdv => {
        if (!rdv.date) return false;
        const rdvDate = new Date(rdv.date).getTime();
        return rdvDate >= startDateTime && rdvDate <= endDateTime;
      });

      console.log('Filtered RDVs for period:', rdvs.length, 'out of', allRdvs.length);

      // Calculate REAL stats based on filtered data
      const pending = rdvs.filter(r => r.statut === 'CREATED').length;
      const completed = rdvs.filter(r => r.statut === 'CONFIRMED').length;
      const cancelled = rdvs.filter(r => r.statut === 'CANCELLED').length;
      const activeBlockages = blockages.filter(b => b.active).length;
      
      // Calculate conversion rate (completed / total)
      const conversionRate = rdvs.length > 0 ? (completed / rdvs.length) * 100 : 0;
      
      // Calculate average daily RDVs
      const dates = [...new Set(rdvs.map(r => r.date))];
      const averageDaily = dates.length > 0 ? rdvs.length / dates.length : 0;
      
      // Find peak hour from filtered data
      const hourCounts = {};
      rdvs.forEach(rdv => {
        const hour = rdv.trancheTime?.split(' - ')[0]?.trim() || '00:00';
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });
      const peakHourEntry = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
      const peakHour = peakHourEntry ? peakHourEntry[0] : 'N/A';
      
      // Find busiest day from filtered data
      const dayCounts = {};
      rdvs.forEach(rdv => {
        if (rdv.date) {
          const day = new Date(rdv.date).toLocaleDateString('en-US', { weekday: 'long' });
          dayCounts[day] = (dayCounts[day] || 0) + 1;
        }
      });
      const busiestDayEntry = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
      const busiestDay = busiestDayEntry ? busiestDayEntry[0] : 'N/A';

      setStats({
        totalRdvs: rdvs.length,
        totalClients: clients.length,
        totalContainers: containers.length,
        totalUsers: users.length,
        totalTranches: tranches.length,
        pendingRdvs: pending,
        completedRdvs: completed,
        cancelledRdvs: cancelled,
        activeBlockages: activeBlockages,
        conversionRate: parseFloat(conversionRate.toFixed(1)),
        averageDaily: parseFloat(averageDaily.toFixed(1)),
        peakHour,
        busiestDay
      });

      // Status distribution
      setRdvStatusData([
        { name: 'Pending', value: pending, color: COLORS.warning },
        { name: 'Completed', value: completed, color: COLORS.success },
        { name: 'Cancelled', value: cancelled, color: COLORS.danger }
      ].filter(item => item.value > 0));

      // Daily breakdown for the selected period
      const dailyData = [];
      const startDate = new Date(dateRange.startDate);
      const endDate = new Date(dateRange.endDate);
      
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const dayRdvs = rdvs.filter(r => r.date === dateStr);
        dailyData.push({
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          fullDate: dateStr,
          appointments: dayRdvs.length,
          completed: dayRdvs.filter(r => r.statut === 'CONFIRMED').length,
          pending: dayRdvs.filter(r => r.statut === 'CREATED').length,
          cancelled: dayRdvs.filter(r => r.statut === 'CANCELLED').length
        });
      }
      setDailyBreakdown(dailyData);

      // Weekly data (group by week)
      const weekMap = new Map();
      
      rdvs.forEach(rdv => {
        if (!rdv.date) return;
        const date = new Date(rdv.date);
        const weekNum = getWeekNumber(date);
        const weekKey = `${date.getFullYear()}-W${weekNum}`;
        
        if (!weekMap.has(weekKey)) {
          weekMap.set(weekKey, {
            week: weekKey,
            appointments: 0,
            completed: 0,
            pending: 0,
            cancelled: 0
          });
        }
        
        const weekData = weekMap.get(weekKey);
        weekData.appointments++;
        if (rdv.statut === 'CONFIRMED') weekData.completed++;
        if (rdv.statut === 'CREATED') weekData.pending++;
        if (rdv.statut === 'CANCELLED') weekData.cancelled++;
      });
      
      setWeeklyRdvs(Array.from(weekMap.values()).slice(-8));

      // Monthly data
      const monthMap = new Map();
      rdvs.forEach(rdv => {
        if (!rdv.date) return;
        const month = rdv.date.substring(0, 7);
        if (!monthMap.has(month)) {
          monthMap.set(month, {
            month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
            appointments: 0,
            completed: 0
          });
        }
        const monthData = monthMap.get(month);
        monthData.appointments++;
        if (rdv.statut === 'CONFIRMED') monthData.completed++;
      });
      
      setMonthlyRdvs(Array.from(monthMap.values()).slice(-6));

      // Calculate REAL tranche usage (for the filtered period)
      const trancheData = tranches.map(tranche => {
        const usage = rdvs.filter(r => r.trancheId === tranche.id).length;
        const quota = tranche.quota || 0;
        return {
          id: tranche.id,
          name: tranche.startTime?.substring(0,5) || 'N/A',
          fullName: `${tranche.startTime?.substring(0,5)} - ${tranche.endTime?.substring(0,5)}`,
          usage,
          quota,
          utilization: quota > 0 ? parseFloat(((usage / quota) * 100).toFixed(1)) : 0,
          available: Math.max(0, quota - usage)
        };
      }).sort((a, b) => b.utilization - a.utilization);
      setTrancheUsage(trancheData);

      // Calculate REAL hourly distribution
      const hours = ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
      const hourlyData = hours.map(hour => {
        const count = rdvs.filter(r => r.trancheTime?.startsWith(hour)).length;
        return { hour, count };
      });
      setHourlyDistribution(hourlyData);

      // Calculate REAL client distribution
      const clientMap = new Map();
      rdvs.forEach(rdv => {
        const clientName = rdv.clientName || 'Unknown';
        clientMap.set(clientName, (clientMap.get(clientName) || 0) + 1);
      });

      const clientStats = Array.from(clientMap.entries())
        .map(([name, count]) => ({ 
          name: name.length > 15 ? name.substring(0, 15) + '...' : name,
          fullName: name,
          value: count 
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);
      setClientDistribution(clientStats);

      // Create REAL recent activities from filtered RDVs
      const activities = rdvs.slice(0, 10).map(rdv => ({
        id: rdv.id,
        type: 'rdv',
        action: rdv.statut === 'CREATED' ? 'created' : rdv.statut === 'CONFIRMED' ? 'confirmed' : 'cancelled',
        description: `RDV #${rdv.id} - ${rdv.clientName || 'Unknown'} - ${rdv.transporterName || 'N/A'}`,
        time: rdv.date ? new Date(rdv.date).toLocaleDateString() : 'N/A',
        icon: rdv.statut === 'CREATED' ? '📅' : rdv.statut === 'CONFIRMED' ? '✅' : '❌',
        color: rdv.statut === 'CREATED' ? COLORS.warning : rdv.statut === 'CONFIRMED' ? COLORS.success : COLORS.danger
      }));
      setRecentActivities(activities);

      // Calculate REAL top performers
      const userMap = new Map();
      rdvs.forEach(rdv => {
        const userName = rdv.createdBy?.username || 'Unknown';
        userMap.set(userName, (userMap.get(userName) || 0) + 1);
      });

      const performerStats = Array.from(userMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      setTopPerformers(performerStats);

      // Generate notifications
      const newNotifications = [];
      if (pending > 0) {
        newNotifications.push({
          id: 1,
          type: 'info',
          message: `${pending} RDV${pending > 1 ? 's' : ''} pending confirmation`,
          time: 'Now'
        });
      }
      if (trancheData.some(t => t.utilization > 90)) {
        newNotifications.push({
          id: 2,
          type: 'warning',
          message: 'Some tranches are near capacity',
          time: 'Now'
        });
      }
      if (activeBlockages > 0) {
        newNotifications.push({
          id: 3,
          type: 'warning',
          message: `${activeBlockages} active blockage${activeBlockages > 1 ? 's' : ''}`,
          time: 'Now'
        });
      }
      setNotifications(newNotifications);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please check your backend connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Helper function to get week number
  const getWeekNumber = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  };

  const handlePeriodChange = (period) => {
    const today = new Date();
    let startDate = new Date();
    
    switch(period) {
      case 'today':
        startDate = today;
        break;
      case 'week':
        startDate.setDate(today.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(today.getMonth() - 1);
        break;
      case '30days':
        startDate.setDate(today.getDate() - 30);
        break;
      case 'custom':
        setShowDatePicker(true);
        return;
      default:
        startDate.setDate(today.getDate() - 30);
    }
    
    setDateRange({
      startDate: startDate.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0],
      period
    });
    setShowDatePicker(false);
  };

  const handleCustomDateChange = (start, end) => {
    setDateRange({
      startDate: start,
      endDate: end,
      period: 'custom'
    });
    setShowDatePicker(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatPeriodLabel = () => {
    switch(dateRange.period) {
      case 'today': return 'Today';
      case 'week': return 'Last 7 Days';
      case 'month': return 'Last 30 Days';
      case '30days': return 'Last 30 Days';
      case 'custom': return `${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}`;
      default: return 'Last 30 Days';
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="modern-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">RDV Analytics</span>
          </div>
          <h1 className="page-title">
            Dashboard Overview
            <span>{formatDate(currentTime)}</span>
          </h1>
        </div>

        <div className="header-right">
          {/* Period Selector */}
          <div className="period-selector">
            <button 
              className={`period-btn ${dateRange.period === 'today' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('today')}
            >
              Today
            </button>
            <button 
              className={`period-btn ${dateRange.period === 'week' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('week')}
            >
              Week
            </button>
            <button 
              className={`period-btn ${dateRange.period === 'month' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('month')}
            >
              Month
            </button>
            <button 
              className={`period-btn ${dateRange.period === '30days' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('30days')}
            >
              30 Days
            </button>
            <button 
              className={`period-btn ${dateRange.period === 'custom' ? 'active' : ''}`}
              onClick={() => setShowDatePicker(!showDatePicker)}
            >
              <CalendarRange size={16} />
              Custom
            </button>
          </div>

          {showDatePicker && (
            <div className="date-picker-popup">
              <DateRangePicker
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                onApply={handleCustomDateChange}
                onClose={() => setShowDatePicker(false)}
              />
            </div>
          )}

          <div className="date-badge">
            <Clock size={16} />
            {formatTime(currentTime)}
          </div>

          <button 
            className={`refresh-button ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={20} className={refreshing ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* Period Info */}
      <div className="period-info">
        <CalendarRange size={16} />
        <span>Showing data for: <strong>{formatPeriodLabel()}</strong></span>
        <span className="period-stats">{stats.totalRdvs} RDVs in this period</span>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchDashboardData} className="retry-btn">Retry</button>
        </div>
      )}

      {/* Hero Stats - Filtered by date range */}
      <div className="hero-grid">
        <div className="hero-card main">
          <div className="hero-icon">
            <Calendar size={32} />
          </div>
          <span className="hero-label">Total RDVs</span>
          <span className="hero-value">{stats.totalRdvs}</span>
          <div className="hero-trend">
            <Activity size={14} />
            {stats.pendingRdvs} pending, {stats.completedRdvs} completed
          </div>
        </div>

        <div className="hero-card">
          <div className="hero-icon">
            <Target size={24} />
          </div>
          <span className="hero-label">Conversion Rate</span>
          <span className="hero-value">{stats.conversionRate}%</span>
          <div className="hero-trend positive">
            <CheckCircle size={14} />
            {stats.completedRdvs} completed
          </div>
        </div>

        <div className="hero-card">
          <div className="hero-icon">
            <Clock size={24} />
          </div>
          <span className="hero-label">Peak Hour</span>
          <span className="hero-value">{stats.peakHour}</span>
          <div className="hero-trend warning">
            <Zap size={14} />
            Busiest time
          </div>
        </div>

        <div className="hero-card">
          <div className="hero-icon">
            <CalendarCheck size={24} />
          </div>
          <span className="hero-label">Busiest Day</span>
          <span className="hero-value">{stats.busiestDay || 'N/A'}</span>
          <div className="hero-trend">
            <Star size={14} />
            Peak day
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Created</span>
            <Calendar size={20} />
          </div>
          <span className="stat-main">{stats.pendingRdvs}</span>
          <span className="stat-sub">{((stats.pendingRdvs / (stats.totalRdvs || 1)) * 100).toFixed(1)}% of total</span>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Confirmed</span>
            <CheckCircle size={20} />
          </div>
          <span className="stat-main">{stats.completedRdvs}</span>
          <span className="stat-sub">{((stats.completedRdvs / (stats.totalRdvs || 1)) * 100).toFixed(1)}% of total</span>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Cancelled</span>
            <XCircle size={20} />
          </div>
          <span className="stat-main">{stats.cancelledRdvs}</span>
          <span className="stat-sub">{((stats.cancelledRdvs / (stats.totalRdvs || 1)) * 100).toFixed(1)}% of total</span>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Avg. Daily</span>
            <Activity size={20} />
          </div>
          <span className="stat-main">{stats.averageDaily}</span>
          <span className="stat-sub">RDVs per day</span>
        </div>
      </div>

      {/* Chart Controls */}
      <div className="chart-controls">
        <button 
          className={`control-btn ${activeChart === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveChart('overview')}
        >
          <Compass size={18} />
          <span>Daily Breakdown</span>
        </button>
        <button 
          className={`control-btn ${activeChart === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveChart('trends')}
        >
          <LineChart size={18} />
          <span>Trends</span>
        </button>
        <button 
          className={`control-btn ${activeChart === 'tranches' ? 'active' : ''}`}
          onClick={() => setActiveChart('tranches')}
        >
          <BarChart3 size={18} />
          <span>Tranches</span>
        </button>
        <button 
          className={`control-btn ${activeChart === 'clients' ? 'active' : ''}`}
          onClick={() => setActiveChart('clients')}
        >
          <Users size={18} />
          <span>Clients</span>
        </button>
      </div>

      {/* Charts - All filtered by date range */}
      <div className="charts-grid">
        {activeChart === 'overview' && (
          <div className="chart-card fade-in">
            <div className="chart-header">
              <h3>Daily Breakdown - {formatPeriodLabel()}</h3>
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-dot primary"></span>
                  Total
                </span>
                <span className="legend-item">
                  <span className="legend-dot success"></span>
                  Completed
                </span>
                <span className="legend-item">
                  <span className="legend-dot warning"></span>
                  Pending
                </span>
                <span className="legend-item">
                  <span className="legend-dot danger"></span>
                  Cancelled
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={dailyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(10px)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
                  }} 
                />
                <Legend />
                <Bar dataKey="appointments" fill="#1881BC" name="Total" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="#27ae60" name="Completed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="#f39c12" name="Pending" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cancelled" fill="#e74c3c" name="Cancelled" radius={[4, 4, 0, 0]} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'trends' && (
          <div className="chart-card fade-in">
            <div className="chart-header">
              <h3>Weekly Trends</h3>
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-dot primary"></span>
                  Total
                </span>
                <span className="legend-item">
                  <span className="legend-dot success"></span>
                  Completed
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={weeklyRdvs}>
                <defs>
                  <linearGradient id="weeklyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1881BC" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1881BC" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="week" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="appointments" 
                  stroke="#1881BC" 
                  fill="url(#weeklyGradient)" 
                  name="Total"
                />
                <Line 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#27ae60" 
                  name="Completed"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'tranches' && (
          <div className="chart-card fade-in">
            <div className="chart-header">
              <h3>Tranche Usage - {formatPeriodLabel()}</h3>
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-dot primary"></span>
                  Current Usage
                </span>
                <span className="legend-item">
                  <span className="legend-dot" style={{ background: '#113E6C' }}></span>
                  Quota
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={trancheUsage}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                <YAxis yAxisId="left" stroke="rgba(255,255,255,0.5)" />
                <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.5)" />
                <Tooltip 
                  formatter={(value, name) => [value, name === 'usage' ? 'Current Usage' : 'Quota']}
                  labelFormatter={(label) => {
                    const item = trancheUsage.find(t => t.name === label);
                    return item?.fullName || label;
                  }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="usage" fill="#1881BC" name="Usage" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="quota" fill="#113E6C" name="Quota" radius={[4, 4, 0, 0]} />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="utilization" 
                  stroke="#f39c12" 
                  name="Utilization %"
                  strokeWidth={2}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeChart === 'clients' && (
          <div className="chart-card fade-in">
            <div className="chart-header">
              <h3>Top Clients - {formatPeriodLabel()}</h3>
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-dot primary"></span>
                  RDVs
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={clientDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis type="number" stroke="rgba(255,255,255,0.5)" />
                <YAxis type="category" dataKey="name" width={120} stroke="rgba(255,255,255,0.5)" />
                <Tooltip 
                  formatter={(value) => [value, 'RDVs']}
                  labelFormatter={(label) => {
                    const item = clientDistribution.find(c => c.name === label);
                    return item?.fullName || label;
                  }}
                />
                <Bar dataKey="value" fill="#1881BC" radius={[0, 4, 4, 0]}>
                  {clientDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[Object.keys(COLORS)[index % 6]]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Bottom Widgets */}
      <div className="widgets-grid">
        {/* Recent Activity - Filtered */}
        <div className="widget">
          <div className="widget-header">
            <h4>Recent Activity</h4>
            <Link to="/rdvs" className="widget-link">
              <ExternalLink size={16} />
            </Link>
          </div>
          <div className="activity-list">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <motion.div 
                  key={index}
                  className="activity-item"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 5 }}
                >
                  <div className="activity-icon" style={{ background: activity.color + '20' }}>
                    <span>{activity.icon}</span>
                  </div>
                  <div className="activity-content">
                    <p className="activity-text">{activity.description}</p>
                    <span className="activity-time">{activity.time}</span>
                  </div>
                  <span className={`activity-status ${activity.action}`}>
                    {activity.action}
                  </span>
                </motion.div>
              ))
            ) : (
              <div className="no-data">No activities in this period</div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="widget">
          <div className="widget-header">
            <h4>Quick Actions</h4>
            <button className="widget-link">
              <Sliders size={16} />
            </button>
          </div>
          <div className="quick-actions-grid">
            <Link to="/rdvs" className="quick-action">
              <Calendar size={24} />
              <span>New RDV</span>
            </Link>
            <Link to="/clients" className="quick-action">
              <Users size={24} />
              <span>Add Client</span>
            </Link>
            <Link to="/containers" className="quick-action">
              <Package size={24} />
              <span>Add Container</span>
            </Link>
            <Link to="/tranches" className="quick-action">
              <Clock size={24} />
              <span>Add Tranche</span>
            </Link>
            <Link to="/blockages" className="quick-action">
              <AlertTriangle size={24} />
              <span>Block Tranche</span>
            </Link>
            <Link to="/users" className="quick-action">
              <UserCheck size={24} />
              <span>Add User</span>
            </Link>
          </div>
        </div>

        {/* Performance Insights - Filtered */}
        <div className="widget">
          <div className="widget-header">
            <h4>Performance Insights</h4>
            <button className="widget-link">
              <Info size={16} />
            </button>
          </div>
          <div className="insights-list">
            <div className="insight-item">
              <div className="insight-icon success">
                <TrendingUp size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-label">Conversion Rate</span>
                <span className="insight-value">{stats.conversionRate}%</span>
              </div>
              <span className="insight-trend positive">
                {stats.completedRdvs}/{stats.totalRdvs}
              </span>
            </div>
            <div className="insight-item">
              <div className="insight-icon warning">
                <Clock size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-label">Avg. Daily</span>
                <span className="insight-value">{stats.averageDaily}</span>
              </div>
              <span className="insight-trend">RDVs/day</span>
            </div>
            <div className="insight-item">
              <div className="insight-icon info">
                <Percent size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-label">Cancellation Rate</span>
                <span className="insight-value">
                  {stats.totalRdvs > 0 ? ((stats.cancelledRdvs / stats.totalRdvs) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <span className="insight-trend warning">
                {stats.cancelledRdvs} cancelled
              </span>
            </div>
            <div className="insight-item">
              <div className="insight-icon purple">
                <Target size={16} />
              </div>
              <div className="insight-content">
                <span className="insight-label">Peak Hour</span>
                <span className="insight-value">{stats.peakHour}</span>
              </div>
              <span className="insight-trend">busiest</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;