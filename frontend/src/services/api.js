import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Survey API (exactly as per now.json)
export const surveyAPI = {
  // Start survey: call /survey/start → returns sessionId + 3 predefined questions
  start: async (user_id, survey_type, language = 'en') => {
    const response = await api.post('/survey/start', {
      user_id,
      survey_type,
      language
    });
    return response.data;
  },

  // On answer: POST /survey/answer (keeps answer in memory)
  answer: async (sessionId, questionId, answer) => {
    const response = await api.post('/survey/answer', {
      sessionId,
      questionId,
      answer
    });
    return response.data;
  },

  // then call /survey/next to fetch next AI-generated question
  next: async (sessionId) => {
    const response = await api.post('/survey/next', {
      sessionId
    });
    return response.data;
  },

  // On final submit: POST /survey/complete → sends all answers to AI and requests analysis
  complete: async (sessionId) => {
    const response = await api.post('/survey/complete', {
      sessionId
    });
    return response.data;
  }
};

// Simple Dashboard API
export const dashboardAPI = {
  get: async (userId) => {
    const response = await api.get(`/dashboard/get?user_id=${userId}`);
    return response.data;
  },
  compare: async (userId, dashboardIdA, dashboardIdB) => {
    const response = await api.get(`/dashboard/compare?user_id=${userId}&dashboard_id_a=${dashboardIdA}&dashboard_id_b=${dashboardIdB}`);
    return response.data;
  }
};

// Simple User API
export const userAPI = {
  getHistory: async (userId, limit = 10, offset = 0) => {
    const response = await api.get(`/user/history?user_id=${userId}&limit=${limit}&offset=${offset}`);
    return response.data;
  }
};

// Simple Health API
export const healthAPI = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  }
};

// Scraping API
export const scrapingAPI = {
  // Get comprehensive career data
  getCareerData: async (careerName) => {
    const response = await api.get(`/scraping/career-data/${encodeURIComponent(careerName)}`);
    return response.data;
  },
  
  // Batch scrape multiple careers
  batchScrape: async (careerNames) => {
    const response = await api.post('/scraping/batch', { careers: careerNames });
    return response.data;
  },
  
  // Get scholarships for a career
  getScholarships: async (careerName) => {
    const response = await api.get(`/scraping/scholarships/${encodeURIComponent(careerName)}`);
    return response.data;
  },
  
  // Get courses for a career
  getCourses: async (careerName) => {
    const response = await api.get(`/scraping/courses/${encodeURIComponent(careerName)}`);
    return response.data;
  },
  
  // Get career information
  getCareerInfo: async (careerName) => {
    const response = await api.get(`/scraping/career-info/${encodeURIComponent(careerName)}`);
    return response.data;
  },
  
  // Get educational resources
  getEducationalResources: async (careerName) => {
    const response = await api.get(`/scraping/educational-resources/${encodeURIComponent(careerName)}`);
    return response.data;
  },
  
  // Legacy scrape function
  scrape: async (url) => {
    const response = await api.post('/scraping/scrape', { url });
    return response.data;
  }
};

export default api;