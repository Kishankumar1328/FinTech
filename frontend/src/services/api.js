import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach JWT token to every request
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle auth errors (e.g. 401 Unauthorized)
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            // We can't use navigate() here easily, but the AuthContext state 
            // will detect the missing token on reload or next check
        }
        return Promise.reject(error);
    }
);

export const dashboardService = {
    getDashboardStats: async (timeframe = 'Monthly') => {
        const response = await apiClient.get('/analytics/dashboard/summary', { params: { timeframe } });
        return response.data;
    }
};

export const forecastingService = {
    getForecast: async (scenario = 'Realistic') => {
        const response = await apiClient.get('/analytics/forecast', { params: { scenario } });
        return response.data;
    }
};

export const healthService = {
    getHealthMetrics: async () => {
        const response = await apiClient.get('/analytics/health-score');
        return response.data;
    }
};

export const cashFlowService = {
    getCashFlow: async () => {
        const response = await apiClient.get('/analytics/cash-flow');
        return response.data;
    }
};

export const expenseService = {
    getExpenses: async () => {
        const response = await apiClient.get('/analytics/expenses');
        return response.data;
    }
};

export const benchmarkService = {
    getBenchmark: async () => {
        const response = await apiClient.get('/analytics/benchmark');
        return response.data;
    }
};

export const recommendationService = {
    getRecommendations: async () => {
        const response = await apiClient.get('/analytics/recommendations');
        return response.data;
    }
};

export const reportService = {
    getReports: async () => {
        const response = await apiClient.get('/analytics/reports');
        return response.data;
    }
};

export const complianceService = {
    getComplianceStatus: async () => {
        const response = await apiClient.get('/analytics/compliance');
        return response.data;
    }
};

export const settingsService = {
    getSettings: async () => {
        const response = await apiClient.get('/analytics/settings');
        return response.data;
    }
};

export const assessmentService = {
    createAssessment: async (data) => {
        const response = await apiClient.post('/assessment/', data);
        return response.data;
    },
    uploadFile: async (file, industry, language) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post('/assessment/upload', formData, {
            params: { industry, language },
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
    downloadReport: async (assessmentData) => {
        const response = await apiClient.post('/assessment/report', assessmentData, {
            responseType: 'blob'
        });
        return response.data;
    }
};

export const jobService = {
    startAssessment: async (data) => {
        const response = await apiClient.post('/analytics/process-assessment', data);
        return response.data;
    },
    getJobStatus: async (jobId) => {
        const response = await apiClient.get(`/analytics/job-status/${jobId}`);
        return response.data;
    }
};

export default apiClient;
