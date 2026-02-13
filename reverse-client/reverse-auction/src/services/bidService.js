import api from './api';

export const bidService = {
  async submitBid(data) {
    const response = await api.post('/bids', data);
    return response.data;
  },

  async getBidsByRequest(requestId) {
    const response = await api.get(`/bids/request/${requestId}`);
    return response.data;
  },

  async getMyBids() {
    const response = await api.get('/bids/my-bids');
    return response.data;
  },

  async acceptBid(bidId) {
    const response = await api.put(`/bids/${bidId}/accept`);
    return response.data;
  },

  async withdrawBid(bidId) {
    await api.put(`/bids/${bidId}/withdraw`);
  }
};