import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Divider,
  Avatar,
  Stack,
} from '@mui/material';
import {
  Search as SearchIcon, 
  Clear as ClearIcon,
  ExpandMore,
  FilterList,
  SavedSearch,
  Download,
  Visibility,
  Timeline,
  Security,
  Computer,
  Public,
  Error,
  Warning,
  Info,
  CheckCircle,
  TableChart,
  ViewList,
  AccountTree,
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';

interface LogEntry {
  id: string;
  timestamp: string;
  level?: string;
  message: string;
  source?: string;
  source_ip?: string;
  source_host?: string;
}

const SearchPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [sourceIp, setSourceIp] = useState('');
  const [timeRange, setTimeRange] = useState('24h');
  const [results, setResults] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'timeline'>('grid');
  const [selectedTab, setSelectedTab] = useState(0);
  const [advancedFilters, setAdvancedFilters] = useState(false);
  const [savedSearches] = useState([
    { name: 'Critical Errors', query: 'level:ERROR OR level:FATAL', count: 45 },
    { name: 'Failed Logins', query: 'failed AND login', count: 156 },
    { name: 'Security Events', query: 'security OR threat OR malware', count: 23 },
    { name: 'Database Errors', query: 'database AND error', count: 67 },
  ]);

  const handleSearch = async (pageNum = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      if (query) params.append('query', query);
      if (level) params.append('level', level);
      params.append('size', pageSize.toString());
      params.append('from', ((pageNum - 1) * pageSize).toString());

      const response = await fetch(`/api/v1/logs/search?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const errorMessage = `Search failed: ${response.status} ${response.statusText}`;
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const logs = data.hits.hits.map((hit: any) => ({ 
        ...hit._source, 
        id: hit._id 
      }));
      
      setResults(logs);
      setTotalResults(data.hits.total.value);
      setPage(pageNum);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setLevel('');
    setResults([]);
    setTotalResults(0);
    setPage(1);
    setError(null);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getLevelColor = (level?: string) => {
    switch (level?.toUpperCase()) {
      case 'ERROR':
      case 'FATAL':
        return 'error';
      case 'WARN':
      case 'WARNING':
        return 'warning';
      case 'INFO':
        return 'info';
      case 'DEBUG':
        return 'default';
      default:
        return 'default';
    }
  };

  const totalPages = Math.ceil(totalResults / pageSize);

  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Event Forensic Analysis
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Advanced log search and investigation platform
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<SavedSearch />}>
            Saved Searches
          </Button>
          <Button variant="contained" startIcon={<Download />}>
            Export Results
          </Button>
        </Stack>
      </Box>

      {/* Search Interface */}
      <Paper sx={{ mb: 3 }}>
        {/* Search Tabs */}
        <Tabs 
          value={selectedTab} 
          onChange={(e, newValue) => setSelectedTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Quick Search" icon={<SearchIcon />} />
          <Tab label="Advanced Query" icon={<FilterList />} />
          <Tab label="Correlation" icon={<AccountTree />} />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {selectedTab === 0 && (
            <Grid container spacing={3}>
              {/* Main Search Bar */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Search Query"
                  placeholder="Search across all log data... (e.g., error AND database, source_ip:192.168.1.1)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch(1);
                    }
                  }}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                    sx: { fontSize: '1.1rem', py: 1 }
                  }}
                  sx={{ 
                    '& .MuiOutlinedInput-root': {
                      height: '60px',
                      fontSize: '1.1rem'
                    }
                  }}
                />
              </Grid>

              {/* Quick Filters */}
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Log Level</InputLabel>
                  <Select
                    value={level}
                    label="Log Level"
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <MenuItem value="">All Levels</MenuItem>
                    <MenuItem value="DEBUG">DEBUG</MenuItem>
                    <MenuItem value="INFO">INFO</MenuItem>
                    <MenuItem value="WARN">WARN</MenuItem>
                    <MenuItem value="ERROR">ERROR</MenuItem>
                    <MenuItem value="FATAL">FATAL</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Time Range</InputLabel>
                  <Select
                    value={timeRange}
                    label="Time Range"
                    onChange={(e) => setTimeRange(e.target.value)}
                  >
                    <MenuItem value="1h">Last Hour</MenuItem>
                    <MenuItem value="6h">Last 6 Hours</MenuItem>
                    <MenuItem value="24h">Last 24 Hours</MenuItem>
                    <MenuItem value="7d">Last 7 Days</MenuItem>
                    <MenuItem value="30d">Last 30 Days</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Source IP"
                  placeholder="e.g., 192.168.1.1"
                  value={sourceIp}
                  onChange={(e) => setSourceIp(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <Box display="flex" gap={1} height="100%">
                  <Button
                    variant="contained"
                    startIcon={<SearchIcon />}
                    onClick={() => handleSearch(1)}
                    disabled={loading}
                    sx={{ flex: 1, height: '56px' }}
                    size="large"
                  >
                    Search
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<ClearIcon />}
                    onClick={handleClear}
                    disabled={loading}
                    sx={{ height: '56px' }}
                  >
                    Clear
                  </Button>
                </Box>
              </Grid>
            </Grid>
          )}

          {selectedTab === 1 && (
            <Box>
              <Accordion expanded={advancedFilters} onChange={() => setAdvancedFilters(!advancedFilters)}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6">Advanced Query Builder</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Message Contains"
                        placeholder="Keywords in log message"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Source Host"
                        placeholder="Hostname or service name"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="User ID"
                        placeholder="User identifier"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Event ID"
                        placeholder="Event identifier"
                      />
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            </Box>
          )}

          {selectedTab === 2 && (
            <Box textAlign="center" py={4}>
              <Security sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Event Correlation Engine
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Find related events across multiple log sources
              </Typography>
            </Box>
          )}
        </Box>

        {/* Saved Searches Sidebar */}
        <Box sx={{ borderTop: 1, borderColor: 'divider', p: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" mb={1}>
            Saved Searches:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {savedSearches.map((search, index) => (
              <Chip
                key={index}
                label={`${search.name} (${search.count})`}
                onClick={() => setQuery(search.query)}
                variant="outlined"
                size="small"
                sx={{ mb: 1 }}
              />
            ))}
          </Stack>
        </Box>
      </Paper>

      {/* Results */}
      <Paper>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6">
                Search Results
                {totalResults > 0 && (
                  <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    ({totalResults.toLocaleString()} events found)
                  </Typography>
                )}
              </Typography>
            </Box>
            
            <Stack direction="row" spacing={1}>
              <Tooltip title="Data Grid View">
                <IconButton 
                  color={viewMode === 'grid' ? 'primary' : 'default'}
                  onClick={() => setViewMode('grid')}
                >
                  <TableChart />
                </IconButton>
              </Tooltip>
              <Tooltip title="List View">
                <IconButton 
                  color={viewMode === 'table' ? 'primary' : 'default'}
                  onClick={() => setViewMode('table')}
                >
                  <ViewList />
                </IconButton>
              </Tooltip>
              <Tooltip title="Timeline View">
                <IconButton 
                  color={viewMode === 'timeline' ? 'primary' : 'default'}
                  onClick={() => setViewMode('timeline')}
                >
                  <Timeline />
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>
        </Box>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Box sx={{ p: 2 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        )}

        {!loading && !error && results.length > 0 && (
          <>
            {/* Grid View (DataGrid) */}
            {viewMode === 'grid' && (
              <Box sx={{ height: 600, width: '100%' }}>
                <DataGrid
                  rows={results.map((log, index) => ({
                    id: log.id,
                    timestamp: formatTimestamp(log.timestamp),
                    level: log.level || 'INFO',
                    source: log.source || log.source_host || log.source_ip || '-',
                    message: log.message,
                    sourceIp: log.source_ip || '-',
                    sourceHost: log.source_host || '-',
                  }))}
                  columns={[
                    {
                      field: 'timestamp',
                      headerName: 'Timestamp',
                      width: 180,
                      renderCell: (params) => (
                        <Typography variant="body2" fontFamily="monospace" fontSize="0.75rem">
                          {params.value}
                        </Typography>
                      ),
                    },
                    {
                      field: 'level',
                      headerName: 'Level',
                      width: 100,
                      renderCell: (params) => (
                        <Chip
                          label={params.value}
                          color={getLevelColor(params.value) as any}
                          size="small"
                        />
                      ),
                    },
                    {
                      field: 'sourceIp',
                      headerName: 'Source IP',
                      width: 140,
                      renderCell: (params) => (
                        <Typography variant="body2" fontFamily="monospace">
                          {params.value}
                        </Typography>
                      ),
                    },
                    {
                      field: 'source',
                      headerName: 'Source',
                      width: 150,
                    },
                    {
                      field: 'message',
                      headerName: 'Message',
                      flex: 1,
                      minWidth: 300,
                    },
                  ]}
                  pageSize={pageSize}
                  rowsPerPageOptions={[25, 50, 100]}
                  pagination
                  disableSelectionOnClick
                  sx={{
                    '& .MuiDataGrid-cell:hover': {
                      cursor: 'pointer',
                    },
                  }}
                />
              </Box>
            )}

            {/* Timeline View */}
            {viewMode === 'timeline' && (
              <Box sx={{ p: 3 }}>
                {results.map((log, index) => (
                  <Card key={log.id} sx={{ mb: 2, border: `2px solid ${getLevelColor(log.level || 'INFO')}`, borderRadius: 2 }}>
                    <CardContent sx={{ py: 2 }}>
                      <Box display="flex" alignItems="center" gap={2} mb={1}>
                        <Avatar
                          sx={{
                            bgcolor: getLevelColor(log.level || 'INFO'),
                            width: 32,
                            height: 32,
                          }}
                        >
                          {log.level === 'ERROR' || log.level === 'FATAL' ? (
                            <Error fontSize="small" />
                          ) : log.level === 'WARN' ? (
                            <Warning fontSize="small" />
                          ) : log.level === 'INFO' ? (
                            <Info fontSize="small" />
                          ) : (
                            <CheckCircle fontSize="small" />
                          )}
                        </Avatar>
                        <Box flex={1}>
                          <Typography variant="body2" fontWeight={600}>
                            {formatTimestamp(log.timestamp)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {log.source || log.source_host || log.source_ip}
                          </Typography>
                        </Box>
                        <Chip
                          label={log.level || 'INFO'}
                          color={getLevelColor(log.level || 'INFO') as any}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" sx={{ pl: 5 }}>
                        {log.message}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Level</TableCell>
                      <TableCell>Source</TableCell>
                      <TableCell>Source IP</TableCell>
                      <TableCell>Message</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.map((log) => (
                      <TableRow key={log.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace" fontSize="0.75rem">
                            {formatTimestamp(log.timestamp)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={log.level || 'INFO'}
                            color={getLevelColor(log.level || 'INFO') as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {log.source || log.source_host || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">
                            {log.source_ip || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              maxWidth: 400,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={log.message}
                          >
                            {log.message}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Tooltip title="View Details">
                            <IconButton size="small">
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Pagination */}
            {totalPages > 1 && viewMode !== 'grid' && (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, newPage) => handleSearch(newPage)}
                  color="primary"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </>
        )}

        {!loading && !error && results.length === 0 && (query || level) && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              No logs found matching your search criteria.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Try different keywords or adjust your filters.
            </Typography>
          </Box>
        )}

        {!loading && !error && results.length === 0 && !query && !level && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              Enter a search query or select filters to find logs.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              You can search by keywords in log messages or filter by log level.
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default SearchPage;