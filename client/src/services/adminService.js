import api from './api';

export const adminService = {
  async getAllReports(params = {}) {
    const response = await api.get('/admin/reports', { params });
    return response.data;
  },

  async updateReportStatus(id, status, note = '') {
    const response = await api.put(`/admin/reports/${id}/status`, {
      status,
      note,
    });
    return response.data;
  },

  async getAnalytics() {
    const response = await api.get('/admin/analytics');
    return response.data;
  },
};
