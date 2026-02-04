import axios, { AxiosInstance } from 'axios';

let apiClient: AxiosInstance;

export function initializeApiClient(token?: string | null) {
  apiClient = axios.create({
    baseURL: '/api',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  return apiClient;
}

export function getApiClient() {
  if (!apiClient) {
    initializeApiClient();
  }
  return apiClient;
}

export function setAuthToken(token: string | null) {
  if (token) {
    getApiClient().defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete getApiClient().defaults.headers.common['Authorization'];
  }
}

// API endpoints
export const api = {
  // Auth
  login: (email: string, password: string) =>
    getApiClient().post('/auth/login', { email, password }),
  register: (email: string, password: string, name: string) =>
    getApiClient().post('/auth/register', { email, password, name }),

  // Users
  getUsers: () => getApiClient().get('/users'),
  assignRole: (userId: string, role: string) =>
    getApiClient().post(`/users/${userId}/assign-role`, { role }),

  // Projects
  getProjects: () => getApiClient().get('/projects'),
  createProject: (title: string, description: string, budget?: number, deadline?: string) =>
    getApiClient().post('/projects', { title, description, budget, deadline }),
  getProject: (projectId: string) => getApiClient().get(`/projects/${projectId}`),

  // Requests
  getRequests: (projectId: string) =>
    getApiClient().get('/requests', { params: { projectId } }),
  createRequest: (projectId: string, proposal?: string) =>
    getApiClient().post('/requests', { projectId, proposal }),
  approveRequest: (requestId: string) =>
    getApiClient().post(`/requests/${requestId}/approve`),

  // Tasks
  getTasks: (projectId: string) =>
    getApiClient().get('/tasks', { params: { projectId } }),
  createTask: (projectId: string, title: string, description: string, deadline: string) =>
    getApiClient().post('/tasks', { projectId, title, description, deadline }),
  updateTask: (taskId: string, updates: any) =>
    getApiClient().patch(`/tasks/${taskId}`, updates),

  // Submissions
  getSubmissions: (taskId: string) =>
    getApiClient().get('/submissions', { params: { taskId } }),
  createSubmission: (taskId: string, fileUrl: string, fileName: string) =>
    getApiClient().post('/submissions', { taskId, fileUrl, fileName }),
  reviewSubmission: (submissionId: string, status: string, feedback?: string) =>
    getApiClient().post(`/submissions/${submissionId}/review`, { status, feedback }),
};
