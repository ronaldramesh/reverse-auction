import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Tab,
  Tabs,
  CircularProgress
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import Navbar from '../components/common/Navbar';
import UserManagement from '../components/admin/UserManagement';
import RequestManagement from '../components/admin/RequestManagement';
import TransactionManagement from '../components/admin/TransactionManagement';
import Analytics from '../components/admin/Analytics';
import api from '../services/api';

const AdminDashboard = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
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
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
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

  if (loading) {
    return (
      <>
        <Navbar />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress />
        </Box>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Admin Dashboard
        </Typography>

        {/* Stats Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Users"
              value={stats?.totalUsers || 0}
              subtitle={`${stats?.totalClients || 0} Clients, ${stats?.totalProviders || 0} Providers`}
              icon={<PeopleIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Requests"
              value={stats?.totalRequests || 0}
              subtitle={`${stats?.openRequests || 0} Open`}
              icon={<AssignmentIcon sx={{ fontSize: 30, color: 'info.main' }} />}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Revenue"
              value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`}
              subtitle={`Platform: ₹${(stats?.platformRevenue || 0).toLocaleString()}`}
              icon={<MonetizationOnIcon sx={{ fontSize: 30, color: 'success.main' }} />}
              color="success"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Bids"
              value={stats?.totalBids || 0}
              subtitle={`${stats?.acceptedBids || 0} Accepted`}
              icon={<TrendingUpIcon sx={{ fontSize: 30, color: 'warning.main' }} />}
              color="warning"
            />
          </Grid>
        </Grid>

        {/* Tabs */}
        <Card elevation={3}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={currentTab} onChange={(e, newValue) => setCurrentTab(newValue)}>
              <Tab label="Users" />
              <Tab label="Requests" />
              <Tab label="Transactions" />
              <Tab label="Analytics" />
            </Tabs>
          </Box>

          <Box sx={{ p: 3 }}>
            {currentTab === 0 && <UserManagement />}
            {currentTab === 1 && <RequestManagement />}
            {currentTab === 2 && <TransactionManagement />}
            {currentTab === 3 && <Analytics />}
          </Box>
        </Card>
      </Container>
    </>
  );
};

export default AdminDashboard;