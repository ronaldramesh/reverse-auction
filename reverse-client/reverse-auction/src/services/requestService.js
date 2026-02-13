import api from './api';

export const requestService = {
  async getAllRequests() {
    const response = await api.get('/requests/open');
    return response.data;
  },

  async getMyRequests() {
    const response = await api.get('/requests/my-requests');
    return response.data;
  },

  async getRequestById(id) {
    const response = await api.get(`/requests/${id}`);
    return response.data;
  },

  async createRequest(data) {
    const response = await api.post('/requests', data);
    return response.data;
  },

  async deleteRequest(id) {
    await api.delete(`/requests/${id}`);
  },

  async searchRequests(keyword) {
    const response = await api.get(`/requests/search?keyword=${keyword}`);
    return response.data;
  },

  async getCategories() {
    const response = await api.get('/categories');
    return response.data;
  }
};