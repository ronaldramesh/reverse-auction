import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip,
  Rating
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import api from '../../services/api';

const TopProviders = () => {
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    fetchTopProviders();
  }, []);

  const fetchTopProviders = async () => {
    try {
      const response = await api.get('/admin/analytics/providers');
      setProviders(response.data);
    } catch (error) {
      console.error('Error fetching top providers:', error);
    }
  };

  const getMedalColor = (index) => {
    switch(index) {
      case 0: return 'gold';
      case 1: return 'silver';
      case 2: return '#cd7f32';
      default: return 'grey';
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          🏆 Top Performing Providers
        </Typography>

        <Box sx={{ mt: 2 }}>
          {providers.map((provider, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                mb: 2,
                bgcolor: index < 3 ? 'action.hover' : 'transparent',
                borderRadius: 2,
                border: index < 3 ? '2px solid' : '1px solid',
                borderColor: index < 3 ? getMedalColor(index) : 'divider'
              }}
            >
              <Box sx={{ position: 'relative' }}>
                <Avatar sx={{ width: 50, height: 50 }}>
                  {provider.name.charAt(0)}
                </Avatar>
                {index < 3 && (
                  <EmojiEventsIcon
                    sx={{
                      position: 'absolute',
                      bottom: -5,
                      right: -5,
                      fontSize: 20,
                      color: getMedalColor(index)
                    }}
                  />
                )}
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  {provider.name}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                  <Rating value={provider.rating} readOnly size="small" precision={0.1} />
                  <Typography variant="caption" color="text.secondary">
                    {provider.totalCompleted} projects
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="h6" color="success.main" fontWeight="bold">
                  ₹{provider.totalEarnings?.toLocaleString()}
                </Typography>
                <Chip
                  label={`#${index + 1}`}
                  size="small"
                  sx={{
                    bgcolor: getMedalColor(index),
                    color: 'white',
                    fontWeight: 'bold'
                  }}
                />
              </Box>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default TopProviders;