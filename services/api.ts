import { useAuthStore } from '../store/authStore';
import { useSimulationStore } from '../store/simulationStore';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...restOptions } = options;

  // Build query string
  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // Set headers
  const reqHeaders = new Headers(headers);
  reqHeaders.set('Content-Type', 'application/json');

  // Inject Auth Token
  const token = useAuthStore.getState().token;
  if (token) {
    reqHeaders.set('Authorization', `Bearer ${token}`);
  }

  // Inject Simulation Scenario Header
  const activeScenario = useSimulationStore.getState().activeScenario;
  if (activeScenario && activeScenario !== 'normal') {
    reqHeaders.set('x-simulate-scenario', activeScenario);
  }

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: reqHeaders,
    });

    // Check for HTTP errors
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { message: `HTTP Error ${response.status}: ${response.statusText}` };
      }
      
      const errorMessage = errorData.message || 'API request failed.';
      const errorCode = errorData.error || 'API_ERROR';
      
      throw {
        status: response.status,
        code: errorCode,
        message: errorMessage,
      };
    }

    return (await response.json()) as T;
  } catch (error: any) {
    // If the error was already structured by us, rethrow it
    if (error.status && error.message) {
      throw error;
    }
    
    // Otherwise, it was a network error (e.g. Server down)
    console.error('Network/Connection error in API Client:', error);
    throw {
      status: 503,
      code: 'NETWORK_ERROR',
      message: 'Failed to establish connection to the backend server. Please verify the API server is running on port 5000.',
    };
  }
}

export const apiService = {
  // Auth API
  auth: {
    register: (body: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request<any>('/auth/me', { method: 'GET' }),
  },

  // Tickets API
  tickets: {
    list: (params?: Record<string, string>) => request<any>('/tickets', { method: 'GET', params }),
    get: (id: string) => request<any>(`/tickets/${id}`, { method: 'GET' }),
    create: (body: any) => request<any>('/tickets', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) => request<any>(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string) => request<any>(`/tickets/${id}`, { method: 'DELETE' }),
    stats: () => request<any>('/tickets/dashboard/stats', { method: 'GET' }),
    agents: () => request<any>('/tickets/agents/list', { method: 'GET' }),
  },
};
