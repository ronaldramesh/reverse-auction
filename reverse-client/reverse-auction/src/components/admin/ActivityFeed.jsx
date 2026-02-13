import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Chip
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GavelIcon from '@mui/icons-material/Gavel';
import PaymentIcon from '@mui/icons-material/Payment';
import api from '../../services/api';

const ActivityFeed = () => {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    fetchRecentActivity();
    // Refresh every 30 seconds
    const interval = setInterval(fetchRecentActivity, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchRecentActivity = async () => {
    try {
      // Fetch recent users, requests, bids
      const [users, requests, bids] = await Promise.all([
        api.get('/admin/users?page=0&size=5'),
        api.get('/admin/requests?page=0&size=5'),
        api.get('/bids/my-bids') // This would need admin endpoint
      ]);

      const recentActivities = [
        ...users.data.content.map(u => ({
          type: 'user',
          icon: <PersonAddIcon />,
          color: 'primary',
          text: `${u.fullName} joined as ${u.role}`,
          time: u.createdAt
        })),
        ...requests.data.content.map(r => ({
          type: 'request',
          icon: <AssignmentIcon />,
          color: 'info',
          text: `New request: ${r.title}`,
          time: r.createdAt
        }))
      ];

      // Sort by time
      recentActivities.sort((a, b) => new Date(b.time) - new Date(a.time));
      setActivities(recentActivities.slice(0, 10));
    } catch (error) {
      console.error('Error fetching activity:', error);
    }
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Recent Activity
        </Typography>

        <List>
          {activities.map((activity, index) => (
            <ListItem key={index} divider={index < activities.length - 1}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: `${activity.color}.light` }}>
                  {activity.icon}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={activity.text}
                secondary={getTimeAgo(activity.time)}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;