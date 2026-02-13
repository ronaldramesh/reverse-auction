import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress
} from '@mui/material';
import { Bar } from 'react-chartjs-2';
import api from '../../services/api';

const CategoryPerformance = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategoryData();
  }, []);

  const fetchCategoryData = async () => {
    try {
      const response = await api.get('/admin/analytics/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching category data:', error);
    }
  };

  const chartData = {
    labels: categories.map(c => c.categoryName),
    datasets: [
      {
        label: 'Number of Requests',
        data: categories.map(c => c.requestCount),
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Category Performance
        </Typography>

        <Box sx={{ height: 300, mb: 3 }}>
          <Bar data={chartData} options={chartOptions} />
        </Box>

        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell align="right">Requests</TableCell>
                <TableCell align="right">Avg. Budget</TableCell>
                <TableCell>Popularity</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((category, index) => (
                <TableRow key={index}>
                  <TableCell>{category.categoryName}</TableCell>
                  <TableCell align="right">{category.requestCount}</TableCell>
                  <TableCell align="right">
                    ₹{Math.round(category.avgBudget).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={(category.requestCount / Math.max(...categories.map(c => c.requestCount))) * 100}
                        sx={{ flex: 1, height: 8, borderRadius: 4 }}
                      />
                      <Typography variant="caption">
                        {Math.round((category.requestCount / Math.max(...categories.map(c => c.requestCount))) * 100)}%
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default CategoryPerformance;