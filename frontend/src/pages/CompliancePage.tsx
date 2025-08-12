import React from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, LinearProgress } from '@mui/material';
import { CheckCircle, Warning, VpnLock } from '@mui/icons-material';

const CompliancePage: React.FC = () => {
  return (
    <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh', p: 3 }}>
      <Typography variant="h4" fontWeight={700} color="primary.main" gutterBottom>
        Compliance Monitoring
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <CheckCircle sx={{ fontSize: 48, color: '#4caf50', mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>GDPR</Typography>
              <Typography variant="body2" color="text.secondary">Compliant</Typography>
              <LinearProgress 
                variant="determinate" 
                value={98} 
                sx={{ mt: 1, height: 6, borderRadius: 3 }}
              />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <CheckCircle sx={{ fontSize: 48, color: '#2196f3', mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>SOX</Typography>
              <Typography variant="body2" color="text.secondary">Compliant</Typography>
              <LinearProgress 
                variant="determinate" 
                value={95} 
                sx={{ mt: 1, height: 6, borderRadius: 3 }}
              />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <Warning sx={{ fontSize: 48, color: '#ff9800', mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>HIPAA</Typography>
              <Typography variant="body2" color="text.secondary">Review Required</Typography>
              <LinearProgress 
                variant="determinate" 
                value={87} 
                sx={{ mt: 1, height: 6, borderRadius: 3 }}
              />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <CheckCircle sx={{ fontSize: 48, color: '#4caf50', mb: 1 }} />
              <Typography variant="h6" fontWeight={600}>PCI DSS</Typography>
              <Typography variant="body2" color="text.secondary">Compliant</Typography>
              <LinearProgress 
                variant="determinate" 
                value={92} 
                sx={{ mt: 1, height: 6, borderRadius: 3 }}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CompliancePage;


