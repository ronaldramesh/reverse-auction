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
  Chip,
  Rating
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WorkIcon from '@mui/icons-material/Work';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import StarIcon from '@mui/icons-material/Star';
import Navbar from '../components/common/Navbar';
import api from '../services/api';

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    activeBids: 0,
    wonProjects: 0,
    totalEarnings: 0,
    rating: 0
  });
  const [myBids, setMyBids] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const bidsResponse = await api.get('/bids/my-bids');
      setMyBids(bidsResponse.data.slice(0, 5));
      
      // Calculate stats
      const active = bidsResponse.data.filter(b => b.status === 'PENDING').length;
      const won = bidsResponse.data.filter(b => b.status === 'ACCEPTED').length;
      
      setStats({
        activeBids: active,
        wonProjects: won,
        totalEarnings: 0, // Will come from provider profile
        rating: 0 // Will come from provider profile
      });

      // Fetch provider profile for earnings and rating
      try {
        const profileResponse = await api.get('/providers/my-profile');
        setStats(prev => ({
          ...prev,
          totalEarnings: profileResponse.data.totalEarnings || 0,
          rating: profileResponse.data.ratingAverage || 0
        }));
      } catch (error) {
        // Provider profile might not exist yet
        console.log('Provider profile not found');
      }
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
            Provider Dashboard
          </Typography>
          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={() => navigate('/requests')}
            size="large"
          >
            Find Projects
          </Button>
        </Box>

        {/* Stats Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Active Bids"
              value={stats.activeBids}
              icon={<WorkIcon sx={{ fontSize: 30, color: 'primary.main' }} />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Won Projects"
              value={stats.wonProjects}
              icon={<WorkIcon sx={{ fontSize: 30, color: 'success.main' }} />}
              color="success"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Earnings"
              value={`₹${stats.totalEarnings}`}
              icon={<MonetizationOnIcon sx={{ fontSize: 30, color: 'warning.main' }} />}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={3}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="body2">
                      Rating
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h4" fontWeight="bold">
                        {stats.rating.toFixed(1)}
                      </Typography>
                      <Rating value={stats.rating} readOnly precision={0.1} />
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      bgcolor: 'info.light',
                      borderRadius: '50%',
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <StarIcon sx={{ fontSize: 30, color: 'info.main' }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* My Bids */}
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              My Recent Bids
            </Typography>
            {myBids.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">
                  No bids yet. Start bidding on projects!
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => navigate('/requests')}
                >
                  Browse Projects
                </Button>
              </Box>
            ) : (
              <Box sx={{ mt: 2 }}>
                {myBids.map((bid) => (
                  <Card
                    key={bid.id}
                    variant="outlined"
                    sx={{ mb: 2, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    onClick={() => navigate(`/requests/${bid.requestId}`)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {bid.requestTitle}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            Timeline: {bid.proposedTimelineDays} days
                          </Typography>
                          <Chip
                            label={bid.status}
                            size="small"
                            color={
                              bid.status === 'PENDING' ? 'warning' :
                              bid.status === 'ACCEPTED' ? 'success' :
                              bid.status === 'REJECTED' ? 'error' : 'default'
                            }
                          />
                        </Box>
                        <Typography variant="h6" color="primary.main" fontWeight="bold">
                          ₹{bid.bidAmount}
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

export default ProviderDashboard;