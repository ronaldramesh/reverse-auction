import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Chip,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Rating
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import Navbar from '../components/common/Navbar';
import { requestService } from '../services/requestService';
import { bidService } from '../services/bidService';
import { useAuth } from '../contexts/AuthContext';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isProvider } = useAuth();
  const [request, setRequest] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openBidDialog, setOpenBidDialog] = useState(false);
  const [bidData, setBidData] = useState({
    bidAmount: '',
    proposedTimelineDays: '',
    coverLetter: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchRequestDetails();
    fetchBids();
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const data = await requestService.getRequestById(id);
      setRequest(data);
    } catch (error) {
      console.error('Error fetching request:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const data = await bidService.getBidsByRequest(id);
      setBids(data);
    } catch (error) {
      console.error('Error fetching bids:', error);
    }
  };

  const handleBidChange = (e) => {
    setBidData({
      ...bidData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitBid = async () => {
    setError('');
    setSuccess('');

    if (!bidData.bidAmount || !bidData.proposedTimelineDays) {
      setError('Please fill all required fields');
      return;
    }

    try {
      await bidService.submitBid({
        requestId: parseInt(id),
        bidAmount: parseFloat(bidData.bidAmount),
        proposedTimelineDays: parseInt(bidData.proposedTimelineDays),
        coverLetter: bidData.coverLetter
      });

      setSuccess('Bid submitted successfully!');
      setOpenBidDialog(false);
      setBidData({ bidAmount: '', proposedTimelineDays: '', coverLetter: '' });
      fetchBids();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit bid');
    }
  };

  const handleAcceptBid = async (bidId) => {
    if (window.confirm('Are you sure you want to accept this bid?')) {
      try {
        await bidService.acceptBid(bidId);
        setSuccess('Bid accepted successfully!');
        fetchRequestDetails();
        fetchBids();
      } catch (error) {
        setError('Failed to accept bid');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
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

  if (!request) {
    return (
      <>
        <Navbar />
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Alert severity="error">Request not found</Alert>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Paper elevation={3} sx={{ p: 4 }}>
          {/* Request Header */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {request.title}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
              <Chip label={request.categoryName} color="primary" />
              <Chip
                label={request.status}
                color={
                  request.status === 'OPEN' ? 'success' :
                  request.status === 'IN_PROGRESS' ? 'warning' :
                  request.status === 'COMPLETED' ? 'primary' : 'default'
                }
              />
              {request.isRemote && <Chip label="Remote" variant="outlined" />}
            </Box>

            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', color: 'text.secondary' }}>
              {request.location && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <LocationOnIcon fontSize="small" />
                  <Typography variant="body2">{request.location}</Typography>
                </Box>
              )}
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AccessTimeIcon fontSize="small" />
                <Typography variant="body2">
                  Posted on {formatDate(request.createdAt)}
                </Typography>
              </Box>

              {request.deadline && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AccessTimeIcon fontSize="small" />
                  <Typography variant="body2">
                    Deadline: {formatDate(request.deadline)}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Budget */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Budget
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MonetizationOnIcon color="primary" />
              <Typography variant="h5" color="primary.main" fontWeight="bold">
                ₹{request.budgetMin} - ₹{request.budgetMax}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Description */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Description
            </Typography>
            <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-wrap' }}>
              {request.description}
            </Typography>
          </Box>

          {/* Action Button for Providers */}
          {isProvider && request.status === 'OPEN' && (
            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={() => setOpenBidDialog(true)}
              >
                Submit Bid
              </Button>
            </Box>
          )}
        </Paper>

        {/* Bids Section */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Bids ({bids.length})
          </Typography>

          {bids.length === 0 ? (
            <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">
                No bids yet. Be the first to bid!
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {bids.map((bid) => (
                <Grid item xs={12} key={bid.id}>
                  <Card elevation={2}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ display: 'flex', gap: 2, flex: 1 }}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {bid.providerName.charAt(0)}
                          </Avatar>
                          
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" gutterBottom>
                              {bid.providerName}
                            </Typography>
                            
                            {bid.providerRating > 0 && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <Rating value={bid.providerRating} readOnly size="small" precision={0.1} />
                                <Typography variant="body2" color="text.secondary">
                                  ({bid.providerCompletedProjects} projects)
                                </Typography>
                              </Box>
                            )}

                            <Typography variant="body2" color="text.secondary" paragraph>
                              Timeline: {bid.proposedTimelineDays} days
                            </Typography>

                            {bid.coverLetter && (
                              <Typography variant="body2" paragraph>
                                {bid.coverLetter}
                              </Typography>
                            )}

                            <Chip
                              label={bid.status}
                              size="small"
                              color={
                                bid.status === 'PENDING' ? 'warning' :
                                bid.status === 'ACCEPTED' ? 'success' :
                                'error'
                              }
                            />
                          </Box>
                        </Box>

                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="h5" color="primary.main" fontWeight="bold">
                            ₹{bid.bidAmount}
                          </Typography>
                          
                          {user?.id === request.clientId && bid.status === 'PENDING' && (
                            <Button
                              variant="contained"
                              size="small"
                              sx={{ mt: 2 }}
                              onClick={() => handleAcceptBid(bid.id)}
                            >
                              Accept Bid
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Container>

      {/* Submit Bid Dialog */}
      <Dialog open={openBidDialog} onClose={() => setOpenBidDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Your Bid</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
          <TextField
            fullWidth
            required
            type="number"
            label="Bid Amount (₹)"
            name="bidAmount"
            value={bidData.bidAmount}
            onChange={handleBidChange}
            margin="normal"
            helperText={`Budget range: ₹${request.budgetMin} - ₹${request.budgetMax}`}
          />

          <TextField
            fullWidth
            required
            type="number"
            label="Proposed Timeline (days)"
            name="proposedTimelineDays"
            value={bidData.proposedTimelineDays}
            onChange={handleBidChange}
            margin="normal"
          />

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Cover Letter"
            name="coverLetter"
            value={bidData.coverLetter}
            onChange={handleBidChange}
            margin="normal"
            placeholder="Explain why you're the best fit for this project..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenBidDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitBid} variant="contained">
            Submit Bid
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default RequestDetails;