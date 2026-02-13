import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Avatar,
  Grid,
  Alert,
  CircularProgress,
  Divider
} from '@mui/material';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const ProfilePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    bio: '',
    hourlyRate: '',
    experienceYears: '',
    portfolioUrl: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      if (user?.role === 'PROVIDER') {
        const response = await api.get('/providers/my-profile');
        setProfileData({
          fullName: response.data.fullName || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          bio: response.data.bio || '',
          hourlyRate: response.data.hourlyRate || '',
          experienceYears: response.data.experienceYears || '',
          portfolioUrl: response.data.portfolioUrl || ''
        });
      } else {
        // For clients, just show basic user info
        setProfileData({
          fullName: user?.fullName || '',
          email: user?.email || '',
          phone: user?.phone || '',
          bio: '',
          hourlyRate: '',
          experienceYears: '',
          portfolioUrl: ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (user?.role === 'PROVIDER') {
        await api.put('/providers/my-profile', profileData);
        setSuccess('Profile updated successfully!');
      } else {
        // For clients, update basic user info
        await api.put('/users/profile', {
          fullName: profileData.fullName,
          phone: profileData.phone
        });
        setSuccess('Profile updated successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSuccess('Profile image updated!');
      // Update profile image URL in state
    } catch (error) {
      setError('Failed to upload image');
    }
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            My Profile
          </Typography>

          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {/* Profile Image */}
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                sx={{ width: 120, height: 120, fontSize: 48 }}
              >
                {profileData.fullName?.charAt(0)}
              </Avatar>
              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="profile-image-upload"
                type="file"
                onChange={handleImageUpload}
              />
              <label htmlFor="profile-image-upload">
                <Button
                  component="span"
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    minWidth: 40,
                    width: 40,
                    height: 40,
                    borderRadius: '50%'
                  }}
                  variant="contained"
                  size="small"
                >
                  <PhotoCamera fontSize="small" />
                </Button>
              </label>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box component="form" onSubmit={handleSubmit}>
            {/* Basic Info */}
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Basic Information
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="fullName"
                  value={profileData.fullName}
                  onChange={handleChange}
                  margin="normal"
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  value={profileData.email}
                  margin="normal"
                  disabled
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleChange}
                  margin="normal"
                />
              </Grid>
            </Grid>

            {/* Provider-specific fields */}
            {user?.role === 'PROVIDER' && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Professional Information
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Bio"
                  name="bio"
                  value={profileData.bio}
                  onChange={handleChange}
                  margin="normal"
                  placeholder="Tell clients about your experience and skills..."
                />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Hourly Rate (₹)"
                      name="hourlyRate"
                      value={profileData.hourlyRate}
                      onChange={handleChange}
                      margin="normal"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Years of Experience"
                      name="experienceYears"
                      value={profileData.experienceYears}
                      onChange={handleChange}
                      margin="normal"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Portfolio URL"
                      name="portfolioUrl"
                      value={profileData.portfolioUrl}
                      onChange={handleChange}
                      margin="normal"
                      placeholder="https://yourportfolio.com"
                    />
                  </Grid>
                </Grid>
              </>
            )}

            <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Save Changes'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </>
  );
};

export default ProfilePage;