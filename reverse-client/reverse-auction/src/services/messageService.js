import api from './api';

export const messageService = {
  async sendMessage(data) {
    const response = await api.post('/messages', data);
    return response.data;
  },

  async getConversation(requestId) {
    const response = await api.get(`/messages/conversation/${requestId}`);
    return response.data;
  },

  async markAsRead(messageId) {
    await api.put(`/messages/${messageId}/read`);
  },

  async getUnreadCount() {
    const response = await api.get('/messages/unread-count');
    return response.data;
  }
};