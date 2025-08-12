import React from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent } from '@mui/material';
import { Security, Shield, BugReport } from '@mui/icons-material';

const ThreatAnalyticsPage: React.FC = () => {
  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', p: 3 }}>
      <Typography variant="h4" fontWeight={700} color="primary.main" gutterBottom>
        Threat Analytics Center
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Security sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6">Security Monitoring</Typography>
              <Typography variant="body2" color="text.secondary">
                Real-time threat detection and analysis
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Shield sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
              <Typography variant="h6">Threat Intelligence</Typography>
              <Typography variant="body2" color="text.secondary">
                Global threat feeds and indicators
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <BugReport sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />
              <Typography variant="h6">Vulnerability Analysis</Typography>
              <Typography variant="body2" color="text.secondary">
                System vulnerability assessment
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ThreatAnalyticsPage;


