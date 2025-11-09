const express = require('express');
const router = express.Router();

// Import services
const SurveyService = require('../services/SurveyService');

// GET /api/user/history - Get user's survey and dashboard history
router.get('/history', async (req, res) => {
  try {
    const { user_id, limit = 10, offset = 0 } = req.query;

    if (!user_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'user_id is required'
      });
    }

    // Get user's survey history
    const surveys = await SurveyService.getUserHistory(user_id, parseInt(limit), parseInt(offset));
    
    // Get user's dashboard history
    const dashboards = await SurveyService.getUserDashboards(user_id, parseInt(limit), parseInt(offset));

    // Combine and sort by date
    const history = [
      ...surveys.map(survey => ({
        type: 'survey',
        id: survey.survey_id,
        status: survey.status,
        survey_type: survey.survey_type,
        created_at: survey.created_at,
        completed_at: survey.completed_at,
        dashboard_id: survey.dashboard_id
      })),
      ...dashboards.map(dashboard => ({
        type: 'dashboard',
        id: dashboard.dashboard_id,
        status: 'completed',
        created_at: dashboard.created_at,
        best_match: dashboard.best_match_overall
      }))
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({
      user_id,
      history,
      total_surveys: surveys.length,
      total_dashboards: dashboards.length,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: history.length
      }
    });

  } catch (error) {
    console.error('Error getting user history:', error);
    res.status(500).json({
      error: 'Failed to get user history',
      message: error.message
    });
  }
});

// GET /api/user/dashboards - Get all dashboards for a user
router.get('/dashboards', async (req, res) => {
  try {
    const { user_id, limit = 10, offset = 0 } = req.query;

    if (!user_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'user_id is required'
      });
    }

    const dashboards = await SurveyService.getUserDashboards(user_id, parseInt(limit), parseInt(offset));

    res.json({
      user_id,
      dashboards: dashboards.map(dashboard => ({
        dashboard_id: dashboard.dashboard_id,
        created_at: dashboard.created_at,
        best_match: dashboard.best_match_overall,
        profile_summary: dashboard.profile_summary,
        recommended_careers_count: dashboard.recommended_careers?.length || 0
      })),
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: dashboards.length
      }
    });

  } catch (error) {
    console.error('Error getting user dashboards:', error);
    res.status(500).json({
      error: 'Failed to get user dashboards',
      message: error.message
    });
  }
});

module.exports = router;
