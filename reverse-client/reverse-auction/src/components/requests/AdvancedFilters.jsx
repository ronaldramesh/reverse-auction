import React, { useState, useEffect } from 'react';
import {
  Drawer,
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Chip,
  Divider,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList';
import { requestService } from '../../services/requestService';

const AdvancedFilters = ({ onFilterChange }) => {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    categoryId: '',
    budgetRange: [0, 100000],
    location: '',
    isRemote: '',
    status: 'OPEN'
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

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    onFilterChange(filters);
    setOpen(false);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      categoryId: '',
      budgetRange: [0, 100000],
      location: '',
      isRemote: '',
      status: 'OPEN'
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.categoryId) count++;
    if (filters.location) count++;
    if (filters.isRemote !== '') count++;
    if (filters.budgetRange[0] !== 0 || filters.budgetRange[1] !== 100000) count++;
    return count;
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<FilterListIcon />}
        onClick={() => setOpen(true)}
      >
        Filters
        {getActiveFilterCount() > 0 && (
          <Chip
            label={getActiveFilterCount()}
            size="small"
            color="primary"
            sx={{ ml: 1 }}
          />
        )}
      </Button>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
      >
        <Box sx={{ width: 350, p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="bold">
              Filters
            </Typography>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Category Filter */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={filters.categoryId}
              label="Category"
              onChange={(e) => handleFilterChange('categoryId', e.target.value)}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Budget Range */}
          <Box sx={{ mb: 3 }}>
            <Typography gutterBottom>
              Budget Range
            </Typography>
            <Slider
              value={filters.budgetRange}
              onChange={(e, newValue) => handleFilterChange('budgetRange', newValue)}
              valueLabelDisplay="auto"
              min={0}
              max={100000}
              step={1000}
              marks={[
                { value: 0, label: '₹0' },
                { value: 100000, label: '₹1L' }
              ]}
            />
            <Typography variant="body2" color="text.secondary">
              ₹{filters.budgetRange[0].toLocaleString()} - ₹{filters.budgetRange[1].toLocaleString()}
            </Typography>
          </Box>

          {/* Location */}
          <TextField
            fullWidth
            label="Location"
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            sx={{ mb: 3 }}
            placeholder="e.g., Mumbai"
          />

          {/* Remote/On-site */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Work Type</InputLabel>
            <Select
              value={filters.isRemote}
              label="Work Type"
              onChange={(e) => handleFilterChange('isRemote', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="true">Remote</MenuItem>
              <MenuItem value="false">On-site</MenuItem>
            </Select>
          </FormControl>

          {/* Status */}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filters.status}
              label="Status"
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="OPEN">Open</MenuItem>
              <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
            </Select>
          </FormControl>

          <Divider sx={{ my: 3 }} />

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleClearFilters}
            >
              Clear All
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApplyFilters}
            >
              Apply Filters
            </Button>
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

export default AdvancedFilters;