import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Divider,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge,
} from '@mui/material';
import {
  TrendingUp,
  Error as ErrorIcon,
  Info as InfoIcon,
  Computer,
  Refresh as RefreshIcon,
  Security,
  Speed,
  Storage,
  NetworkCheck,
  Warning,
  CheckCircle,
  Cancel,
  Timeline,
  Assessment,
  Shield,
  BugReport,
  Visibility,
  CloudDownload,
  Public,
  VpnLock,
} from '@mui/icons-material';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
         ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, ScatterChart, Scatter } from 'recharts';

interface DashboardData {
  summary: {
    total_logs: number;
    error_count: number;
    error_rate: number;
    unique_sources: number;
    unique_hosts: number;
  };
  level_distribution: Record<string, number>;
  source_distribution: Record<string, number>;
  top_errors: Array<{ message: string; count: number }>;
  top_sources: Array<{ source_ip: string; count: number }>;
}

// Generate enterprise-level sample data
const generateEnterpriseData = () => {
  const now = new Date();
  const timelineData = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
    return {
      time: hour.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      events: Math.floor(Math.random() * 1000) + 500,
      errors: Math.floor(Math.random() * 50) + 10,
      warnings: Math.floor(Math.random() * 100) + 50,
      threats: Math.floor(Math.random() * 5) + 1,
    };
  });

  const threatData = [
    { name: 'Malware Detection', value: 23, severity: 'high' },
    { name: 'Failed Logins', value: 156, severity: 'medium' },
    { name: 'Privilege Escalation', value: 8, severity: 'critical' },
    { name: 'Data Exfiltration', value: 3, severity: 'critical' },
    { name: 'Suspicious Network', value: 45, severity: 'medium' },
  ];

  const systemHealth = [
    { component: 'Log Collectors', status: 'healthy', value: 98.5 },
    { component: 'Indexing Engine', status: 'healthy', value: 99.2 },
    { component: 'Search Service', status: 'warning', value: 87.3 },
    { component: 'Alert Engine', status: 'healthy', value: 96.8 },
    { component: 'Storage', status: 'healthy', value: 94.1 },
  ];

  return { timelineData, threatData, systemHealth };
};

const DashboardPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState(24);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [enterpriseData] = useState(generateEnterpriseData());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/dashboard/overview?hours=${timeRange}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch data');

      const data = await response.json();
      setDashboardData(data);
      setError(null);
      setLastUpdate(new Date());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [timeRange]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#d32f2f';
      case 'high': return '#f57c00';
      case 'medium': return '#fbc02d';
      case 'low': return '#388e3c';
      default: return '#1976d2';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return '#4caf50';
      case 'warning': return '#ff9800';
      case 'critical': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  // Enterprise KPIs
  const kpis = [
    { 
      title: 'Events Processed', 
      value: formatNumber(dashboardData?.summary.total_logs || 0), 
      change: '+12.5%',
      icon: Timeline,
      color: '#1976d2'
    },
    { 
      title: 'Active Threats', 
      value: '34', 
      change: '-8.2%',
      icon: Security,
      color: '#d32f2f'
    },
    { 
      title: 'System Health', 
      value: '96.8%', 
      change: '+2.1%',
      icon: Speed,
      color: '#2e7d32'
    },
    { 
      title: 'Storage Used', 
      value: '1.2TB', 
      change: '+5.7%',
      icon: Storage,
      color: '#ed6c02'
    },
  ];

  if (loading && !dashboardData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        Failed to load dashboard: {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Security Operations Center
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last updated: {lastUpdate.toLocaleTimeString()} • Real-time monitoring active
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={2}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(Number(e.target.value))}
            >
              <MenuItem value={1}>Last Hour</MenuItem>
              <MenuItem value={4}>Last 4 Hours</MenuItem>
              <MenuItem value={12}>Last 12 Hours</MenuItem>
              <MenuItem value={24}>Last 24 Hours</MenuItem>
              <MenuItem value={72}>Last 3 Days</MenuItem>
            </Select>
          </FormControl>
          
          <Tooltip title="Refresh Dashboard">
            <IconButton 
              onClick={fetchDashboardData} 
              color="primary"
              sx={{ 
                bgcolor: 'primary.main', 
                color: 'white',
                '&:hover': { bgcolor: 'primary.dark' }
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Enterprise KPI Cards */}
        {kpis.map((kpi, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ 
              height: '140px',
              background: `linear-gradient(135deg, ${kpi.color}15 0%, ${kpi.color}25 100%)`,
              border: `1px solid ${kpi.color}30`,
              position: 'relative',
              overflow: 'hidden'
            }}>
              <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography variant="h3" fontWeight={700} color={kpi.color}>
                      {kpi.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      {kpi.title}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: kpi.color, width: 48, height: 48 }}>
                    <kpi.icon sx={{ fontSize: 24 }} />
                  </Avatar>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip 
                    label={kpi.change} 
                    size="small" 
                    color={kpi.change.startsWith('+') ? 'success' : 'error'}
                    sx={{ fontSize: '0.75rem', fontWeight: 600 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    vs last period
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {/* System Health Status */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <Speed color="primary" />
              <Typography variant="h6" fontWeight={600}>
                System Health Monitor
              </Typography>
            </Box>
            <List>
              {enterpriseData.systemHealth.map((item, index) => (
                <ListItem key={index} sx={{ px: 0 }}>
                  <ListItemIcon>
                    <CheckCircle 
                      sx={{ 
                        color: getStatusColor(item.status),
                        fontSize: 20
                      }} 
                    />
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.component}
                    secondary={
                      <Box sx={{ mt: 1 }}>
                        <Box display="flex" justifyContent="space-between" mb={0.5}>
                          <Typography variant="caption">Availability</Typography>
                          <Typography variant="caption" fontWeight={600}>
                            {item.value}%
                          </Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={item.value} 
                          sx={{ 
                            height: 6, 
                            borderRadius: 3,
                            bgcolor: 'grey.200',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: getStatusColor(item.status)
                            }
                          }}
                        />
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Threat Analytics */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <Security color="error" />
              <Typography variant="h6" fontWeight={600}>
                Threat Analytics
              </Typography>
              <Badge badgeContent={enterpriseData.threatData.length} color="error" />
            </Box>
            <List sx={{ maxHeight: '300px', overflow: 'auto' }}>
              {enterpriseData.threatData.map((threat, index) => (
                <ListItem 
                  key={index} 
                  sx={{ 
                    px: 0, 
                    py: 1.5,
                    borderLeft: `4px solid ${getSeverityColor(threat.severity)}`,
                    pl: 2,
                    mb: 1,
                    bgcolor: `${getSeverityColor(threat.severity)}10`,
                    borderRadius: 1
                  }}
                >
                  <ListItemIcon>
                    <Shield sx={{ color: getSeverityColor(threat.severity) }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" fontWeight={600}>
                          {threat.name}
                        </Typography>
                        <Chip 
                          label={threat.value} 
                          size="small" 
                          sx={{ 
                            bgcolor: getSeverityColor(threat.severity),
                            color: 'white',
                            fontWeight: 600
                          }}
                        />
                      </Box>
                    }
                    secondary={
                      <Chip 
                        label={threat.severity.toUpperCase()} 
                        size="small" 
                        variant="outlined"
                        sx={{ 
                          color: getSeverityColor(threat.severity),
                          borderColor: getSeverityColor(threat.severity),
                          fontSize: '0.7rem',
                          mt: 0.5
                        }}
                      />
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Real-time Event Timeline */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <Timeline color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Event Timeline (24h)
              </Typography>
            </Box>
            <Box sx={{ height: '320px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={enterpriseData.timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 10 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis tick={{ fontSize: 10 }} />
                  <RechartsTooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff',
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="events" 
                    stackId="1"
                    stroke="#1976d2" 
                    fill="#1976d2" 
                    fillOpacity={0.3}
                    name="Events"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="warnings" 
                    stackId="1"
                    stroke="#ff9800" 
                    fill="#ff9800" 
                    fillOpacity={0.3}
                    name="Warnings"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="errors" 
                    stackId="1"
                    stroke="#f44336" 
                    fill="#f44336" 
                    fillOpacity={0.3}
                    name="Errors"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="threats" 
                    stackId="1"
                    stroke="#9c27b0" 
                    fill="#9c27b0" 
                    fillOpacity={0.5}
                    name="Threats"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Log Level Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <Assessment color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Event Distribution
              </Typography>
            </Box>
            <Box sx={{ height: '320px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={Object.entries(dashboardData?.level_distribution || {}).map(([level, count]) => ({
                      name: level,
                      value: count,
                      color: level === 'ERROR' || level === 'FATAL' ? '#f44336' : 
                             level === 'WARN' ? '#ff9800' : 
                             level === 'INFO' ? '#2196f3' : '#4caf50'
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={40}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {Object.entries(dashboardData?.level_distribution || {}).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff',
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Network Activity Map */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <Public color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Geographic Activity
              </Typography>
            </Box>
            <Box sx={{ height: '320px', bgcolor: '#f5f5f5', borderRadius: 2, p: 2 }}>
              <Typography variant="h4" color="text.secondary" textAlign="center" sx={{ mt: 10 }}>
                🌍
              </Typography>
              <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mt: 2 }}>
                Interactive World Map
              </Typography>
              <Typography variant="body2" color="text.secondary" textAlign="center">
                Showing real-time log sources by geography
              </Typography>
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-around' }}>
                <Box textAlign="center">
                  <Typography variant="h6" color="primary">142</Typography>
                  <Typography variant="caption">US East</Typography>
                </Box>
                <Box textAlign="center">
                  <Typography variant="h6" color="primary">89</Typography>
                  <Typography variant="caption">Europe</Typography>
                </Box>
                <Box textAlign="center">
                  <Typography variant="h6" color="primary">67</Typography>
                  <Typography variant="caption">Asia Pacific</Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Top Network Sources */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '400px' }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <NetworkCheck color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Top Network Sources
              </Typography>
            </Box>
            <List sx={{ maxHeight: '300px', overflow: 'auto' }}>
              {dashboardData?.top_sources.map((source, index) => (
                <ListItem key={index} sx={{ px: 0, py: 1 }}>
                  <ListItemIcon>
                    <Computer color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" fontFamily="monospace" fontWeight={600}>
                          {source.source_ip}
                        </Typography>
                        <Chip 
                          label={source.count} 
                          size="small" 
                          color="primary"
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>
                    }
                    secondary={
                      <Box display="flex" gap={1} mt={0.5}>
                        <Chip label="Active" size="small" color="success" variant="outlined" />
                        <Chip label="Internal" size="small" color="info" variant="outlined" />
                      </Box>
                    }
                  />
                </ListItem>
              ))}
              {(!dashboardData?.top_sources || dashboardData.top_sources.length === 0) && (
                <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 5 }}>
                  No network sources found
                </Typography>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Compliance Dashboard */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <VpnLock color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Compliance & Security Monitoring
              </Typography>
            </Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Box textAlign="center" sx={{ p: 2, bgcolor: '#e8f5e8', borderRadius: 2 }}>
                  <CheckCircle sx={{ fontSize: 48, color: '#4caf50', mb: 1 }} />
                  <Typography variant="h6" fontWeight={600}>GDPR</Typography>
                  <Typography variant="body2" color="text.secondary">Compliant</Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={98} 
                    sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: '#c8e6c9' }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box textAlign="center" sx={{ p: 2, bgcolor: '#e3f2fd', borderRadius: 2 }}>
                  <CheckCircle sx={{ fontSize: 48, color: '#2196f3', mb: 1 }} />
                  <Typography variant="h6" fontWeight={600}>SOX</Typography>
                  <Typography variant="body2" color="text.secondary">Compliant</Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={95} 
                    sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: '#bbdefb' }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box textAlign="center" sx={{ p: 2, bgcolor: '#fff3e0', borderRadius: 2 }}>
                  <Warning sx={{ fontSize: 48, color: '#ff9800', mb: 1 }} />
                  <Typography variant="h6" fontWeight={600}>HIPAA</Typography>
                  <Typography variant="body2" color="text.secondary">Review Required</Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={87} 
                    sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: '#ffe0b2' }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box textAlign="center" sx={{ p: 2, bgcolor: '#e8f5e8', borderRadius: 2 }}>
                  <CheckCircle sx={{ fontSize: 48, color: '#4caf50', mb: 1 }} />
                  <Typography variant="h6" fontWeight={600}>PCI DSS</Typography>
                  <Typography variant="body2" color="text.secondary">Compliant</Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={92} 
                    sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: '#c8e6c9' }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;