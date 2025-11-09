const fs = require('fs').promises;
const path = require('path');

class SurveyService {
  constructor() {
    this.dataDir = process.env.DATA_DIR || './src/data';
    this.surveysFile = path.join(this.dataDir, 'surveys.json');
    this.dashboardsFile = path.join(this.dataDir, 'dashboards.json');
    this.ensureDataDirectory();
  }

  async ensureDataDirectory() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error('Error creating data directory:', error);
    }
  }

  // Get initial questions based on survey type and language
  getInitialQuestions(surveyType, language = 'en') {
    const questions = {
      beginner: [
        {
          id: "bq1",
          text: "Which subjects do you enjoy most at school? (pick up to 3)",
          type: "multi_choice_freeform",
          choices_example: ["Mathematics", "Science", "English", "Social Studies", "Computer Science", "Arts"]
        },
        {
          id: "bq2", 
          text: "What matters most to you in a job? (choose top 2)",
          type: "multi_choice",
          choices: ["Stability", "High salary", "Creativity", "Helping others", "Flexible hours", "Prestige"]
        },
        {
          id: "bq3",
          text: "Do you prefer working mostly with: people, data/ideas, physical objects/tools, or computers?",
          type: "single_choice",
          choices: ["People", "Data/Ideas", "Physical objects/tools", "Computers"]
        }
      ],
      experienced: [
        {
          id: "eq1",
          text: "Name the top 3 fields or job titles you're considering or currently exploring.",
          type: "multi_free_text"
        },
        {
          id: "eq2",
          text: "Which skills do you already have? (list or select)",
          type: "multi_choice_freeform",
          choices_example: ["Python", "Excel", "Public speaking", "UX design", "Project management"]
        },
        {
          id: "eq3",
          text: "What kind of career change/preference do you want? (pivot, deepen, freelance, leadership)",
          type: "single_choice",
          choices: ["Pivot to new field", "Deepen in current field", "Freelance/contract", "Move to leadership"]
        }
      ]
    };

    return questions[surveyType] || questions.beginner;
  }

  // Save survey session to file
  async saveSurveySession(surveySession) {
    try {
      let surveys = {};
      try {
        const data = await fs.readFile(this.surveysFile, 'utf8');
        surveys = JSON.parse(data);
      } catch (error) {
        // File doesn't exist, start with empty object
        surveys = {};
      }

      surveys[surveySession.survey_id] = surveySession;
      await fs.writeFile(this.surveysFile, JSON.stringify(surveys, null, 2));
      
      return surveySession;
    } catch (error) {
      console.error('Error saving survey session:', error);
      throw error;
    }
  }

  // Get survey session by ID
  async getSurveySession(surveyId) {
    try {
      const data = await fs.readFile(this.surveysFile, 'utf8');
      const surveys = JSON.parse(data);
      return surveys[surveyId] || null;
    } catch (error) {
      console.error('Error reading survey session:', error);
      return null;
    }
  }

  // Save dashboard to file
  async saveDashboard(dashboard) {
    try {
      let dashboards = {};
      try {
        const data = await fs.readFile(this.dashboardsFile, 'utf8');
        dashboards = JSON.parse(data);
      } catch (error) {
        // File doesn't exist, start with empty object
        dashboards = {};
      }

      const dashboardId = dashboard.dashboard_id || `dashboard_${Date.now()}`;
      dashboard.dashboard_id = dashboardId;
      dashboard.created_at = new Date().toISOString();

      dashboards[dashboardId] = dashboard;
      await fs.writeFile(this.dashboardsFile, JSON.stringify(dashboards, null, 2));
      
      return dashboardId;
    } catch (error) {
      console.error('Error saving dashboard:', error);
      throw error;
    }
  }

  // Get dashboard by ID
  async getDashboard(dashboardId) {
    try {
      const data = await fs.readFile(this.dashboardsFile, 'utf8');
      const dashboards = JSON.parse(data);
      return dashboards[dashboardId] || null;
    } catch (error) {
      console.error('Error reading dashboard:', error);
      return null;
    }
  }

  // Get user's survey history
  async getUserHistory(userId, limit = 10, offset = 0) {
    try {
      const data = await fs.readFile(this.surveysFile, 'utf8');
      const surveys = JSON.parse(data);
      
      const userSurveys = Object.values(surveys)
        .filter(survey => survey.user_id === userId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(offset, offset + limit);

      return userSurveys;
    } catch (error) {
      console.error('Error reading user history:', error);
      return [];
    }
  }

  // Get all dashboards for a user
  async getUserDashboards(userId, limit = 10, offset = 0) {
    try {
      const data = await fs.readFile(this.dashboardsFile, 'utf8');
      const dashboards = JSON.parse(data);
      
      const userDashboards = Object.values(dashboards)
        .filter(dashboard => dashboard.user_id === userId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(offset, offset + limit);

      return userDashboards;
    } catch (error) {
      console.error('Error reading user dashboards:', error);
      return [];
    }
  }
}

module.exports = new SurveyService();
