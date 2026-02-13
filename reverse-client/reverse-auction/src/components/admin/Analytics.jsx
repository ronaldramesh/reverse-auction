import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import api from '../../services/api';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState(null);
  const [userGrowthData, setUserGrowthData] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [revenueResponse, userResponse] = await Promise.all([
        api.get('/admin/analytics/revenue'),
        api.get('/admin/analytics/users')
      ]);

      setRevenueData(revenueResponse.data);
      setUserGrowthData(userResponse.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Revenue Chart Data
  const revenueChartData = {
    labels: revenueData?.revenueByMonth?.map(item => 
      `${getMonthName(item.month)} ${item.year}`
    ).reverse() || [],
    datasets: [
      {
        label: 'Total Revenue',
        data: revenueData?.revenueByMonth?.map(item => item.revenue).reverse() || [],
        borderColor: 'rgb(102, 126, 234)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Platform Fee',
        data: revenueData?.revenueByMonth?.map(item => item.platformFee).reverse() || [],
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  // User Growth Chart Data
  const userGrowthChartData = {
    labels: userGrowthData?.userGrowth?.map(item => 
      `${getMonthName(item.month)} ${item.year}`
    ).reverse() || [],
    datasets: [
      {
        label: 'New Users',
        data: userGrowthData?.userGrowth?.map(item => item.count).reverse() || [],
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: 'rgb(102, 126, 234)',
        borderWidth: 1
      }
    ]
  };

  // Request Status Distribution (Mock data - you can add real endpoint)
  const requestStatusData = {
    labels: ['Open', 'In Progress', 'Completed', 'Cancelled'],
    datasets: [
      {
        data: [30, 20, 45, 5],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(59, 130, 246)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString();
          }
        }
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      }
    }
  };

  function getMonthName(month) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1];
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      {/* Revenue Over Time */}
      <Grid item xs={12} lg={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Revenue Overview (Last 12 Months)
            </Typography>
            <Box sx={{ height: 400 }}>
              <Line data={revenueChartData} options={chartOptions} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Request Status Distribution */}
      <Grid item xs={12} lg={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Request Status Distribution
            </Typography>
            <Box sx={{ height: 400 }}>
              <Doughnut data={requestStatusData} options={doughnutOptions} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* User Growth */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              User Growth (Last 12 Months)
            </Typography>
            <Box sx={{ height: 400 }}>
              <Bar data={userGrowthChartData} options={barChartOptions} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Key Metrics Cards */}
      <Grid item xs={12} md={3}>
        <Card sx={{ bgcolor: 'primary.light', color: 'white' }}>
          <CardContent>
            <Typography variant="body2" gutterBottom>
              Avg. Request Value
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              ₹15,240
            </Typography>
            <Typography variant="caption">
              +12% from last month
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card sx={{ bgcolor: 'success.light', color: 'white' }}>
          <CardContent>
            <Typography variant="body2" gutterBottom>
              Success Rate
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              87.5%
            </Typography>
            <Typography variant="caption">
              Completed projects
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card sx={{ bgcolor: 'warning.light', color: 'white' }}>
          <CardContent>
            <Typography variant="body2" gutterBottom>
              Avg. Bids per Request
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              4.2
            </Typography>
            <Typography variant="caption">
              -5% from last month
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card sx={{ bgcolor: 'info.light', color: 'white' }}>
          <CardContent>
            <Typography variant="body2" gutterBottom>
              Active Providers
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              342
            </Typography>
            <Typography variant="caption">
              +28 new this month
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default Analytics;