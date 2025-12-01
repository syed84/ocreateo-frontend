const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface User {
  userId: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Task {
  taskId: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WebSocketClient {
  id: string;
  rooms: string[];
}

export interface CronStatus {
  cronEnabled: boolean;
  jobs: Array<{
    name: string;
    schedule: string;
    running: boolean;
  }>;
}

class ApiClient {
  private getAuthHeader(): HeadersInit {
    if (typeof window === 'undefined') return {};
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
      const data = await response.json();
      return data;
    } catch (error) {
      return {
        success: false,
        message: 'Failed to parse response',
      };
    }
  }

  async register(email: string, password: string, role: 'user' | 'admin' = 'user'): Promise<ApiResponse<{ user: User }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      return this.handleResponse<{ user: User }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: User }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await this.handleResponse<{ token: string; user: User }>(response);
      
      if (data.success && data.data?.token) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
      }
      
      return data;
    } catch (error) {
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  async getTasks(): Promise<ApiResponse<{ tasks: Task[] }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        headers: this.getAuthHeader(),
      });
      return this.handleResponse<{ tasks: Task[] }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch tasks',
      };
    }
  }

  async createTask(title: string, description: string): Promise<ApiResponse<{ task: Task }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: { ...this.getAuthHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      });
      return this.handleResponse<{ task: Task }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create task',
      };
    }
  }

  async updateTask(taskId: string, updates: Partial<Pick<Task, 'title' | 'description' | 'completed'>>): Promise<ApiResponse<{ task: Task }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { ...this.getAuthHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return this.handleResponse<{ task: Task }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update task',
      };
    }
  }

  async deleteTask(taskId: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: this.getAuthHeader(),
      });
      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete task',
      };
    }
  }

  // Admin endpoints
  async getAllTasks(): Promise<ApiResponse<{ tasks: Task[]; total: number }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/tasks`, {
        headers: this.getAuthHeader(),
      });
      return this.handleResponse<{ tasks: Task[]; total: number }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch all tasks',
      };
    }
  }

  async getWebSocketClients(): Promise<ApiResponse<{ totalClients: number; clients: WebSocketClient[] }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/websocket/clients`, {
        headers: this.getAuthHeader(),
      });
      return this.handleResponse<{ totalClients: number; clients: WebSocketClient[] }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch WebSocket clients',
      };
    }
  }

  async testBroadcast(event: string, data: any): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/websocket/test-broadcast`, {
        method: 'POST',
        headers: { ...this.getAuthHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, data }),
      });
      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send broadcast',
      };
    }
  }

  async triggerReminders(): Promise<ApiResponse<{ timestamp: string }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/cron/trigger-reminders`, {
        method: 'POST',
        headers: this.getAuthHeader(),
      });
      return this.handleResponse<{ timestamp: string }>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to trigger reminders',
      };
    }
  }

  async getCronStatus(): Promise<ApiResponse<CronStatus>> {
    try {
      const response = await fetch(`${API_BASE_URL}/cron/status`, {
        headers: this.getAuthHeader(),
      });
      return this.handleResponse<CronStatus>(response);
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch cron status',
      };
    }
  }
}

export const api = new ApiClient();