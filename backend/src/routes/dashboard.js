const express = require('express');
const router = express.Router();

// In-memory dashboard store (shared with survey route)
// In a real app, this would be a proper database
const dashboardStore = new Map();

// GET /api/dashboard/get - Get dashboard by user_id or dashboard_id
router.get('/get', async (req, res) => {
  try {
    const { user_id, dashboard_id } = req.query;

    if (!user_id && !dashboard_id) {
      return res.status(400).json({
        error: 'Missing required parameters',
        message: 'Either user_id or dashboard_id is required'
      });
    }

    let dashboard;

    if (dashboard_id) {
      // Get specific dashboard
      dashboard = dashboardStore.get(dashboard_id);
      if (!dashboard) {
        return res.status(404).json({
          error: 'Dashboard not found',
          message: 'Invalid dashboard_id'
        });
      }
    } else {
      // Get latest dashboard for user
      const userDashboards = Array.from(dashboardStore.values())
        .filter(d => d.user_id === user_id)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      if (userDashboards.length === 0) {
        return res.status(404).json({
          error: 'No dashboard found',
          message: 'User has no completed surveys'
        });
      }
      dashboard = userDashboards[0];
    }

    res.json({
      dashboard_id: dashboard.dashboard_id,
      user_id: dashboard.user_id,
      created_at: dashboard.timestamp,
      dashboard: dashboard
    });

  } catch (error) {
    console.error('Error getting dashboard:', error);
    res.status(500).json({
      error: 'Failed to get dashboard',
      message: error.message
    });
  }
});

// GET /api/dashboard/compare - Compare two dashboards
router.get('/compare', async (req, res) => {
  try {
    const { user_id, dashboard_id_a, dashboard_id_b } = req.query;

    if (!user_id || !dashboard_id_a || !dashboard_id_b) {
      return res.status(400).json({
        error: 'Missing required parameters',
        message: 'user_id, dashboard_id_a, and dashboard_id_b are required'
      });
    }

    // Get both dashboards
    const dashboardA = await SurveyService.getDashboard(dashboard_id_a);
    const dashboardB = await SurveyService.getDashboard(dashboard_id_b);

    if (!dashboardA || !dashboardB) {
      return res.status(404).json({
        error: 'Dashboard not found',
        message: 'One or both dashboard IDs are invalid'
      });
    }

    // Validate user ownership
    if (dashboardA.user_id !== user_id || dashboardB.user_id !== user_id) {
      return res.status(403).json({
        error: 'Unauthorized',
        message: 'Dashboards do not belong to this user'
      });
    }

    // Compare dashboards
    const comparison = compareDashboards(dashboardA, dashboardB);

    res.json({
      dashboard_a: {
        id: dashboardA.dashboard_id,
        created_at: dashboardA.created_at,
        best_match: dashboardA.best_match_overall
      },
      dashboard_b: {
        id: dashboardB.dashboard_id,
        created_at: dashboardB.created_at,
        best_match: dashboardB.best_match_overall
      },
      comparison: comparison
    });

  } catch (error) {
    console.error('Error comparing dashboards:', error);
    res.status(500).json({
      error: 'Failed to compare dashboards',
      message: error.message
    });
  }
});

// Helper function to compare two dashboards
function compareDashboards(dashboardA, dashboardB) {
  const comparison = {
    delta_summary: "",
    improvements_suggested: [],
    career_changes: [],
    skill_improvements: [],
    salary_changes: []
  };

  // Compare best match
  const bestMatchA = dashboardA.best_match_overall;
  const bestMatchB = dashboardB.best_match_overall;

  if (bestMatchA.career_name !== bestMatchB.career_name) {
    comparison.career_changes.push({
      from: bestMatchA.career_name,
      to: bestMatchB.career_name,
      match_change: bestMatchB.match_percent - bestMatchA.match_percent
    });
  }

  // Compare recommended careers
  const careersA = dashboardA.recommended_careers || [];
  const careersB = dashboardB.recommended_careers || [];

  careersA.forEach(careerA => {
    const careerB = careersB.find(c => c.career_name === careerA.career_name);
    if (careerB) {
      const matchChange = careerB.match_percent - careerA.match_percent;
      if (Math.abs(matchChange) > 5) {
        comparison.skill_improvements.push({
          career: careerA.career_name,
          match_change: matchChange,
          previous_match: careerA.match_percent,
          current_match: careerB.match_percent
        });
      }
    }
  });

  // Generate delta summary
  if (comparison.career_changes.length > 0) {
    comparison.delta_summary += `Career focus shifted from ${bestMatchA.career_name} to ${bestMatchB.career_name}. `;
  }

  if (comparison.skill_improvements.length > 0) {
    comparison.delta_summary += `Skill improvements detected in ${comparison.skill_improvements.length} career areas. `;
  }

  if (comparison.delta_summary === "") {
    comparison.delta_summary = "No significant changes detected between assessments.";
  }

  // Generate improvement suggestions
  if (bestMatchB.match_percent > bestMatchA.match_percent) {
    comparison.improvements_suggested.push("Your career match percentage has improved! Keep developing relevant skills.");
  }

  if (careersB.length > careersA.length) {
    comparison.improvements_suggested.push("New career options have been identified based on your updated profile.");
  }

  return comparison;
}

// Export the dashboard store for use in survey route
module.exports = { router, dashboardStore };
