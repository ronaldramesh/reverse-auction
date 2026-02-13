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
  TextField,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AdvancedFilters from '../components/requests/AdvancedFilters';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import Navbar from '../components/common/Navbar';
import { requestService } from '../services/requestService';

const RequestList = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    categoryId: '',
    budgetRange: [0, 100000],
    location: '',
    isRemote: '',
    status: 'OPEN'
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async (appliedFilters = filters) => {
  try {
    setLoading(true);
    let data = await requestService.getAllRequests();
    
    // Apply filters
    if (appliedFilters.categoryId) {
      data = data.filter(r => r.categoryId === parseInt(appliedFilters.categoryId));
    }
    if (appliedFilters.location) {
      data = data.filter(r => 
        r.location?.toLowerCase().includes(appliedFilters.location.toLowerCase())
      );
    }
    if (appliedFilters.isRemote !== '') {
      data = data.filter(r => r.isRemote === (appliedFilters.isRemote === 'true'));
    }
    if (appliedFilters.status) {
      data = data.filter(r => r.status === appliedFilters.status);
    }
    if (appliedFilters.budgetRange) {
      data = data.filter(r => 
        r.budgetMin >= appliedFilters.budgetRange[0] &&
        r.budgetMax <= appliedFilters.budgetRange[1]
      );
    }
    
    setRequests(data);
  } catch (error) {
    console.error('Error fetching requests:', error);
  } finally {
    setLoading(false);
  }
};
const handleFilterChange = (newFilters) => {
  setFilters(newFilters);
  fetchRequests(newFilters);
};

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      try {
        setLoading(true);
        const data = await requestService.searchRequests(searchTerm);
        setRequests(data);
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setLoading(false);
      }
    } else {
      fetchRequests();
    }
  };



  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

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
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Browse Service Requests
        </Typography>

        {/* Search Bar */}
        <Box sx={{ mb: 4 }}>
          <TextField
            fullWidth
            placeholder="Search for services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              endAdornment: (
                <Button variant="contained" onClick={handleSearch}>
                  Search
                </Button>
              )
            }}
          />
        </Box>
        <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
  <AdvancedFilters onFilterChange={handleFilterChange} />
</Box>

        {/* Request Cards */}
        {requests.length === 0 ? (
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" align="center" color="text.secondary" sx={{ py: 4 }}>
                No requests found. Try adjusting your search.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {requests.map((request) => (
              <Grid item xs={12} key={request.id}>
                <Card
                  elevation={3}
                  sx={{
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 6
                    }
                  }}
                  onClick={() => navigate(`/requests/${request.id}`)}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" gutterBottom fontWeight="bold">
                          {request.title}
                        </Typography>
                        
                        <Typography variant="body1" color="text.secondary" paragraph>
                          {request.description.length > 200
                            ? `${request.description.substring(0, 200)}...`
                            : request.description}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
                          <Chip
                            label={request.categoryName}
                            color="primary"
                            variant="outlined"
                            size="small"
                          />
                          
                          {request.location && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <LocationOnIcon fontSize="small" color="action" />
                              <Typography variant="body2" color="text.secondary">
                                {request.location}
                              </Typography>
                            </Box>
                          )}

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AccessTimeIcon fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              Posted {formatDate(request.createdAt)}
                            </Typography>
                          </Box>

                          {request.deadline && (
                            <Typography variant="body2" color="error">
                              Deadline: {formatDate(request.deadline)}
                            </Typography>
                          )}
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Chip
                            label={`${request.totalBids} Bids`}
                            size="small"
                            color="info"
                          />
                          <Chip
                            label={request.isRemote ? 'Remote' : 'On-site'}
                            size="small"
                          />
                        </Box>
                      </Box>

                      <Box sx={{ textAlign: 'right', ml: 2 }}>
                        <Typography variant="h5" color="primary.main" fontWeight="bold">
                          ₹{request.budgetMin} - ₹{request.budgetMax}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Budget Range
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/requests/${request.id}`);
                            }}
                          >
                            View Details
                          </Button>
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </>
  );
};

export default RequestList;
