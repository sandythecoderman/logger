import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Badge,
  Avatar,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Tabs,
  Tab,
  Alert,
} from '@mui/material';
import { 
  Notifications, 
  NotificationsActive,
  Security,
  Warning,
  Error,
  Info,
  CheckCircle,
  Schedule,
  Settings,
  TrendingUp,
  Assessment,
  Speed,
  Add,
  Visibility,
} from '@mui/icons-material';

interface AlertRule {
  id: string;
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'paused' | 'disabled';
  triggerCount: number;
  lastTriggered?: string;
  category: string;
}

interface AlertInstance {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'new' | 'acknowledged' | 'investigating' | 'resolved';
  timestamp: string;
  message: string;
  affectedSources: string[];
  assignedTo?: string;
}

const AlertsPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [alertRules] = useState<AlertRule[]>([
    {
      id: '1',
      name: 'Critical System Errors',
      description: 'Detects critical errors across all systems',
      severity: 'critical',
      status: 'active',
      triggerCount: 23,
      lastTriggered: '2024-01-15T10:30:00Z',
      category: 'System Health'
    },
    {
      id: '2', 
      name: 'Failed Login Attempts',
      description: 'Multiple failed login attempts from same IP',
      severity: 'high',
      status: 'active',
      triggerCount: 156,
      lastTriggered: '2024-01-15T11:45:00Z',
      category: 'Security'
    },
    {
      id: '3',
      name: 'High Memory Usage',
      description: 'Memory usage above 90% for extended period',
      severity: 'medium',
      status: 'active',
      triggerCount: 8,
      lastTriggered: '2024-01-15T09:15:00Z',
      category: 'Performance'
    },
    {
      id: '4',
      name: 'Database Connection Issues',
      description: 'Database connection timeouts or failures',
      severity: 'high',
      status: 'paused',
      triggerCount: 45,
      lastTriggered: '2024-01-15T08:22:00Z',
      category: 'Database'
    },
  ]);

  const [alertInstances] = useState<AlertInstance[]>([
    {
      id: '1',
      ruleId: '1',
      ruleName: 'Critical System Errors',
      severity: 'critical',
      status: 'new',
      timestamp: '2024-01-15T11:30:00Z',
      message: 'System crash detected on production server srv-01',
      affectedSources: ['srv-01', 'api-gateway'],
      assignedTo: 'John Doe'
    },
    {
      id: '2',
      ruleId: '2',
      ruleName: 'Failed Login Attempts',
      severity: 'high',
      status: 'investigating',
      timestamp: '2024-01-15T11:45:00Z',
      message: '15 failed login attempts from IP 192.168.1.100 in 5 minutes',
      affectedSources: ['auth-service'],
      assignedTo: 'Jane Smith'
    },
    {
      id: '3',
      ruleId: '3',
      ruleName: 'High Memory Usage',
      severity: 'medium',
      status: 'acknowledged',
      timestamp: '2024-01-15T09:15:00Z',
      message: 'Memory usage at 94% on database server',
      affectedSources: ['db-primary'],
    },
  ]);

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
      case 'active': return '#4caf50';
      case 'paused': return '#ff9800';
      case 'disabled': return '#f44336';
      case 'new': return '#f44336';
      case 'acknowledged': return '#ff9800';
      case 'investigating': return '#2196f3';
      case 'resolved': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <Error />;
      case 'high': return <Warning />;
      case 'medium': return <Info />;
      case 'low': return <CheckCircle />;
      default: return <Info />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  // Calculate alert statistics
  const alertStats = {
    total: alertInstances.length,
    new: alertInstances.filter(a => a.status === 'new').length,
    acknowledged: alertInstances.filter(a => a.status === 'acknowledged').length,
    investigating: alertInstances.filter(a => a.status === 'investigating').length,
    resolved: alertInstances.filter(a => a.status === 'resolved').length,
  };

  const ruleStats = {
    total: alertRules.length,
    active: alertRules.filter(r => r.status === 'active').length,
    paused: alertRules.filter(r => r.status === 'paused').length,
    disabled: alertRules.filter(r => r.status === 'disabled').length,
  };

  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Alert Management Center
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor, manage and respond to security and operational alerts
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<Settings />}>
            Configure Rules
          </Button>
          <Button variant="contained" startIcon={<Add />}>
            New Alert Rule
          </Button>
        </Stack>
      </Box>

      {/* Alert Statistics */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card sx={{ 
            height: '120px',
            background: 'linear-gradient(135deg, #f4433615 0%, #f4433625 100%)',
            border: '1px solid #f4433630',
          }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h3" fontWeight={700} color="#d32f2f">
                    {alertStats.new}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    New Alerts
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#d32f2f', width: 48, height: 48 }}>
                  <NotificationsActive sx={{ fontSize: 24 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ 
            height: '120px',
            background: 'linear-gradient(135deg, #ff980015 0%, #ff980025 100%)',
            border: '1px solid #ff980030',
          }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h3" fontWeight={700} color="#f57c00">
                    {alertStats.investigating}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Under Investigation
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#f57c00', width: 48, height: 48 }}>
                  <Assessment sx={{ fontSize: 24 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ 
            height: '120px',
            background: 'linear-gradient(135deg, #4caf5015 0%, #4caf5025 100%)',
            border: '1px solid #4caf5030',
          }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h3" fontWeight={700} color="#2e7d32">
                    {ruleStats.active}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Active Rules
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#2e7d32', width: 48, height: 48 }}>
                  <Speed sx={{ fontSize: 24 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ 
            height: '120px',
            background: 'linear-gradient(135deg, #197bd215 0%, #197bd225 100%)',
            border: '1px solid #197bd230',
          }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h3" fontWeight={700} color="#1976d2">
                    98.5%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Alert Accuracy
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: '#1976d2', width: 48, height: 48 }}>
                  <TrendingUp sx={{ fontSize: 24 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Paper>
        <Tabs 
          value={selectedTab} 
          onChange={(e, newValue) => setSelectedTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={
            <Badge badgeContent={alertStats.new + alertStats.investigating} color="error">
              Active Alerts
            </Badge>
          } />
          <Tab label="Alert Rules" />
          <Tab label="Alert History" />
          <Tab label="Notifications" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* Active Alerts Tab */}
          {selectedTab === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Active Alert Instances
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Severity</TableCell>
                      <TableCell>Alert Rule</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Message</TableCell>
                      <TableCell>Assigned To</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {alertInstances.map((alert) => (
                      <TableRow key={alert.id} hover>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Avatar
                              sx={{
                                bgcolor: getSeverityColor(alert.severity),
                                width: 24,
                                height: 24,
                              }}
                            >
                              {getSeverityIcon(alert.severity)}
                            </Avatar>
                            <Chip
                              label={alert.severity.toUpperCase()}
                              size="small"
                              sx={{
                                bgcolor: getSeverityColor(alert.severity),
                                color: 'white',
                                fontWeight: 600
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {alert.ruleName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={alert.status.toUpperCase()}
                            size="small"
                            sx={{
                              bgcolor: getStatusColor(alert.status),
                              color: 'white',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace" fontSize="0.75rem">
                            {formatTimestamp(alert.timestamp)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ maxWidth: 300 }}>
                            {alert.message}
                          </Typography>
                          <Stack direction="row" spacing={0.5} mt={0.5}>
                            {alert.affectedSources.map((source, index) => (
                              <Chip
                                key={index}
                                label={source}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '0.7rem' }}
                              />
                            ))}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {alert.assignedTo || 'Unassigned'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <IconButton size="small" color="primary">
                              <Visibility fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="warning">
                              <Schedule fontSize="small" />
                            </IconButton>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Alert Rules Tab */}
          {selectedTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Alert Rule Configuration
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Rule Name</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Severity</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Trigger Count</TableCell>
                      <TableCell>Last Triggered</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {alertRules.map((rule) => (
                      <TableRow key={rule.id} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {rule.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {rule.description}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={rule.category} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={rule.severity.toUpperCase()}
                            size="small"
                            sx={{
                              bgcolor: getSeverityColor(rule.severity),
                              color: 'white',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={rule.status.toUpperCase()}
                            size="small"
                            sx={{
                              bgcolor: getStatusColor(rule.status),
                              color: 'white',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {rule.triggerCount}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace" fontSize="0.75rem">
                            {rule.lastTriggered ? formatTimestamp(rule.lastTriggered) : 'Never'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <IconButton size="small" color="primary">
                              <Visibility fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="warning">
                              <Settings fontSize="small" />
                            </IconButton>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* Other tabs placeholder */}
          {selectedTab === 2 && (
            <Box textAlign="center" py={4}>
              <Schedule sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Alert History
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Historical alert data and trends
              </Typography>
            </Box>
          )}

          {selectedTab === 3 && (
            <Box textAlign="center" py={4}>
              <Notifications sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Notification Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Configure email, SMS, and webhook notifications
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default AlertsPage;


