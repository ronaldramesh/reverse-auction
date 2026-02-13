import api from './api';

export const paymentService = {
  async createOrder(data) {
    const response = await api.post('/payments/create-order', data);
    return response.data;
  },

  async verifyPayment(data) {
    const response = await api.post('/payments/verify', data);
    return response.data;
  },

  async releasePayment(transactionId) {
    const response = await api.put(`/payments/release/${transactionId}`);
    return response.data;
  }
};