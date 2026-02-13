import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
import PaymentIcon from '@mui/icons-material/Payment';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRequests: 0,
    activeRequests: 0,
    totalBids: 0,
    completedProjects: 0
  });
  const [recentRequests, setRecentRequests] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/requests/my-requests');
      setRecentRequests(response.data.slice(0, 5));
      
      // Calculate stats
      const total = response.data.length;
      const active = response.data.filter(r => r.status === 'OPEN' || r.status === 'IN_PROGRESS').length;
      const completed = response.data.filter(r => r.status === 'COMPLETED').length;
      const totalBids = response.data.reduce((sum, r) => sum + r.totalBids, 0);
      
      setStats({
        totalRequests: total,
        activeRequests: active,
        totalBids: totalBids,
        completedProjects: completed
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <Card elevation={3}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              bgcolor: `${color}.light`,
              borderRadius: '50%',
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" fontWeight="bold">
            Client Dashboard
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
            onClick={() => navigate('/requests/create')}
            size="large"
          >
            Post New Request
          </Button>
        </Box>

        {/* Stats Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Requests"
              value={stats.totalRequests}
              icon={<AssignmentIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Active Requests"
              value={stats.activeRequests}
              icon={<AssignmentIcon sx={{ fontSize: 30, color: 'warning.main' }} />}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Bids Received"
              value={stats.totalBids}
              icon={<PeopleIcon sx={{ fontSize: 30, color: 'info.main' }} />}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Completed"
              value={stats.completedProjects}
              icon={<PaymentIcon sx={{ fontSize: 30, color: 'success.main' }} />}
              color="success"
            />
          </Grid>
        </Grid>

        {/* Recent Requests */}
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Recent Requests
            </Typography>
            {recentRequests.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">
                  No requests yet. Post your first request!
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => navigate('/requests/create')}
                >
                  Create Request
                </Button>
              </Box>
            ) : (
              <Box sx={{ mt: 2 }}>
                {recentRequests.map((request) => (
                  <Card
                    key={request.id}
                    variant="outlined"
                    sx={{ mb: 2, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    onClick={() => navigate(`/requests/${request.id}`)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {request.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {request.description.substring(0, 100)}...
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Chip
                              label={request.status}
                              size="small"
                              color={
                                request.status === 'OPEN' ? 'success' :
                                request.status === 'IN_PROGRESS' ? 'warning' :
                                request.status === 'COMPLETED' ? 'primary' : 'default'
                              }
                            />
                            <Typography variant="body2" color="text.secondary">
                              {request.totalBids} bids
                            </Typography>
                          </Box>
                        </Box>
                        <Typography variant="h6" color="primary.main" fontWeight="bold">
                          ₹{request.budgetMin} - ₹{request.budgetMax}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>
    </>
  );
};

export default ClientDashboard;