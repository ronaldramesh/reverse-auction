import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Switch,
  FormControlLabel,
  CircularProgress
} from '@mui/material';
import Navbar from '../components/common/Navbar';
import { requestService } from '../services/requestService';

const CreateRequest = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState([]);
const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    budgetMin: '',
    budgetMax: '',
    deadline: '',
    location: '',
    isRemote: true
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await requestService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'isRemote' ? checked : value
    });
  };
const handleFileUpload = async (e) => {
  const files = Array.from(e.target.files);
  setUploading(true);

  try {
    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return {
        url: response.data.url,
        name: response.data.fileName
      };
    });

    const uploadedFiles = await Promise.all(uploadPromises);
    setAttachments([...attachments, ...uploadedFiles]);
  } catch (error) {
    setError('Failed to upload files');
  } finally {
    setUploading(false);
  }
};

const handleRemoveFile = (index) => {
  const newAttachments = [...attachments];
  newAttachments.splice(index, 1);
  setAttachments(newAttachments);
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (parseFloat(formData.budgetMin) > parseFloat(formData.budgetMax)) {
      setError('Minimum budget cannot be greater than maximum budget');
      return;
    }

    setLoading(true);

    try {
      const data = {
        ...formData,
        budgetMin: parseFloat(formData.budgetMin),
        budgetMax: parseFloat(formData.budgetMax),
        categoryId: parseInt(formData.categoryId)
      };

      await requestService.createRequest(data);
      navigate('/client/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Post a Service Request
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Describe your project and let providers bid on it
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <TextField
              fullWidth
              required
              label="Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              margin="normal"
              placeholder="e.g., Need a professional logo design"
            />

            <TextField
              fullWidth
              required
              multiline
              rows={4}
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              margin="normal"
              placeholder="Describe your project in detail..."
            />

            <FormControl fullWidth margin="normal" required>
              <InputLabel>Category</InputLabel>
              <Select
                name="categoryId"
                value={formData.categoryId}
                label="Category"
                onChange={handleChange}
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                required
                type="number"
                label="Minimum Budget (₹)"
                name="budgetMin"
                value={formData.budgetMin}
                onChange={handleChange}
                margin="normal"
              />

              <TextField
                fullWidth
                required
                type="number"
                label="Maximum Budget (₹)"
                name="budgetMax"
                value={formData.budgetMax}
                onChange={handleChange}
                margin="normal"
              />
            </Box>

            <TextField
              fullWidth
              type="date"
              label="Deadline"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              margin="normal"
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              fullWidth
              label="Location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              margin="normal"
              placeholder="e.g., Mumbai, India"
            />
            <Box sx={{ mt: 2 }}>
  <input
    accept="image/*,application/pdf,.doc,.docx"
    style={{ display: 'none' }}
    id="file-upload"
    type="file"
    multiple
    onChange={handleFileUpload}
  />
  <label htmlFor="file-upload">
    <Button
      variant="outlined"
      component="span"
      startIcon={<AttachFileIcon />}
      disabled={uploading}
    >
      {uploading ? 'Uploading...' : 'Attach Files'}
    </Button>
  </label>

  {attachments.length > 0 && (
    <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {attachments.map((file, index) => (
        <Chip
          key={index}
          label={file.name}
          onDelete={() => handleRemoveFile(index)}
          deleteIcon={<CloseIcon />}
        />
      ))}
    </Box>
  )}
</Box>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.isRemote}
                  onChange={handleChange}
                  name="isRemote"
                  color="primary"
                />
              }
              label="Remote work allowed"
              sx={{ mt: 2 }}
            />

            <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Post Request'}
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/client/dashboard')}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </>
  );
};

export default CreateRequest;