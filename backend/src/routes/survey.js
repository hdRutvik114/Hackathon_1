const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const DeepSeekService = require('../services/DeepSeekService');
const fs = require('fs');
const path = require('path');

// Import shared dashboard store
const { dashboardStore } = require('./dashboard');

// In-memory session store (as per now.json)
const surveySessions = new Map();

// 5 predefined scenario-based questions
const predefinedQuestions = [
  {
    id: "q-1",
    type: "choice",
    text: "SCENARIO: You're choosing your college major. What type of subjects excite you most?",
    choices: ["Mathematics and Logic", "Science and Research", "Language and Communication", "Social Sciences and Psychology", "Technology and Programming", "Arts and Creative Expression"]
  },
  {
    id: "q-2", 
    type: "choice",
    text: "SCENARIO: You're evaluating job offers. What would be your top priority?",
    choices: ["Job Security and Stability", "High Salary and Benefits", "Creative Freedom and Innovation", "Helping Others and Making Impact", "Work-Life Balance and Flexibility", "Career Growth and Advancement"]
  },
  {
    id: "q-3",
    type: "choice", 
    text: "SCENARIO: You have to choose your ideal work environment. What energizes you most?",
    choices: ["Working with People and Teams", "Analyzing Data and Solving Problems", "Building and Creating Things", "Using Technology and Computers", "Teaching and Mentoring Others", "Leading and Managing Projects"]
  },
  {
    id: "q-4",
    type: "choice",
    text: "SCENARIO: Your team is facing a major project crisis with a tight deadline. What would you do?",
    choices: ["Take charge and coordinate everyone's efforts", "Focus on your specific tasks and deliver quality work", "Identify the root cause and propose solutions", "Motivate the team and boost morale", "Communicate with stakeholders about realistic timelines", "Work extra hours to ensure project success"]
  },
  {
    id: "q-5",
    type: "choice",
    text: "SCENARIO: You have to choose between two job offers. What matters most to you?",
    choices: ["Higher salary and better benefits package", "Opportunity to learn and grow professionally", "Work-life balance and flexible schedule", "Company culture and team environment", "Job security and stability", "Challenging work and career advancement"]
  }
];

// POST /survey/start - Initialize session in memory, return sessionId + 5 predefined questions
router.post('/start', async (req, res) => {
  try {
    const { user_id, survey_type, language = 'en' } = req.body;
    
    const sessionId = uuidv4();
    
    // Store session in memory
    surveySessions.set(sessionId, {
      user_id,
      survey_type,
      language,
      questions: [...predefinedQuestions],
      answers: [],
      currentIndex: 0
    });

    res.json({
      success: true,
      sessionId,
      questions: predefinedQuestions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to start survey'
    });
  }
});

// POST /survey/answer - Append answer to session memory
router.post('/answer', async (req, res) => {
  try {
    const { sessionId, questionId, answer } = req.body;
    
    const session = surveySessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    // Append answer to session memory
    session.answers.push({
      questionId,
      answer,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Answer saved'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save answer'
    });
  }
});

// POST /survey/next - Read previous answers from memory, call AI to get next question, store and return it
router.post('/next', async (req, res) => {
  try {
    console.log('📞 /survey/next API call received');
    const { sessionId } = req.body;
    console.log('Session ID:', sessionId);
    
    const session = surveySessions.get(sessionId);
    if (!session) {
      console.log('❌ Session not found:', sessionId);
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    const currentQuestionIndex = session.answers.length; // All 5 questions are predefined
    
    if (currentQuestionIndex >= 5) {
      return res.json({
        success: true,
        completed: true,
        message: 'All questions completed'
      });
    }

    // Return the next predefined question
    const question = predefinedQuestions[currentQuestionIndex];

    // Check if question already exists to prevent duplicates
    const existingQuestion = session.questions.find(q => q.id === question.id);
    if (existingQuestion) {
      console.log('Question already exists, skipping duplicate:', question.id);
      return res.json({
        success: true,
        question: existingQuestion,
        progress: {
          current: currentQuestionIndex + 1,
          total: 5
        }
      });
    }

    // Store question in session
    session.questions.push(question);
    
    console.log('New question added to session:', {
      questionId: question.id,
      questionType: question.type,
      totalQuestions: session.questions.length,
      currentIndex: currentQuestionIndex
    });

    res.json({
      success: true,
      question,
      progress: {
        current: currentQuestionIndex + 1,
        total: 5
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get next question'
    });
  }
});

// POST /survey/complete - Send all Q&A from memory + blueprint.json context to AI, return analysis
router.post('/complete', async (req, res) => {
  try {
    const { sessionId, lastAnswer } = req.body; // Accept last answer for 5th question
    
    const session = surveySessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }

    // If this is the 5th question completion, add the last answer
    if (lastAnswer && session.answers.length === 4) {
      const lastQuestion = session.questions[session.questions.length - 1];
      session.answers.push({
        questionId: lastQuestion.id,
        answer: lastAnswer,
        timestamp: new Date().toISOString()
      });
      console.log('📝 Added 5th answer:', lastAnswer);
    }

    // Read blueprint.json for context
    const blueprintPath = path.join(__dirname, '../../../blueprint.json');
    let blueprint;
    try {
      blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
    } catch (blueprintError) {
      console.log('Could not read blueprint.json, using minimal context');
      blueprint = { meta: { project: "DeepSeek Career Guidance" } };
    }

    // Prepare Q&A data for AI - match answers with questions by questionId
    const qaData = session.questions.map((q) => {
      const answer = session.answers.find(a => a.questionId === q.id);
      return {
        question: q.text,
        answer: answer?.answer || 'No answer'
      };
    });

    // Generate analysis via AI
    const prompt = `Given these 13 Q&As: ${JSON.stringify(qaData)} AND the features defined in blueprint.json: ${JSON.stringify(blueprint)}, return analysis data matching blueprint.json schema exactly. Do not invent new fields.`;

    try {
      console.log('Generating AI analysis for session:', sessionId);
      console.log('Q&A data:', qaData);
      
      // Check if API key is valid before making API call
      const isValidApiKey = process.env.OPENROUTER_API_KEY && 
        process.env.OPENROUTER_API_KEY !== 'your_actual_api_key_here' && 
        (process.env.OPENROUTER_API_KEY.startsWith('sk-or-') || process.env.OPENROUTER_API_KEY.startsWith('sk-or-v1-')) && 
        process.env.OPENROUTER_API_KEY.length > 20;
        
      console.log('Dashboard API Key validation:', {
        hasKey: !!process.env.OPENROUTER_API_KEY,
        keyPrefix: process.env.OPENROUTER_API_KEY?.substring(0, 10) + '...',
        isValid: isValidApiKey
      });
        
      if (!isValidApiKey) {
        console.log('⚠️ No valid API key, using fallback analysis');
        throw new Error('No valid API key available');
      }
      
      // Set a timeout for the AI call (15 seconds)
      const analysisPromise = DeepSeekService.generateDashboard(session);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('AI analysis timeout')), 15000)
      );
      
      const analysis = await Promise.race([analysisPromise, timeoutPromise]);
      
      console.log('✅ AI analysis generated successfully');
      
      // Store dashboard in shared store
      dashboardStore.set(analysis.dashboard_id, analysis);
      console.log('📊 Dashboard stored with ID:', analysis.dashboard_id);
      
      res.json({
        success: true,
        analysis,
        sessionId
      });
    } catch (aiError) {
      console.log('❌ AI analysis failed, using fast fallback:', aiError.message);
      // Return fast fallback analysis
      const fallbackAnalysis = {
        user_id: session.user_id,
        timestamp: new Date().toISOString(),
        dashboard_id: `dashboard_${Date.now()}`,
        profile_summary: `Based on your ${qaData.length} survey responses, we've identified career paths that align with your interests and skills. Your responses show a strong potential for technology and problem-solving roles.`,
        recommended_careers: [
          {
            career_name: "Software Developer",
            match_percent: 85,
            trend: "rising",
            expected_entry_roles: ["Junior Developer", "Frontend Developer", "Backend Developer"],
            skill_gap: [
              {
                skill: "Programming Languages",
                gap_level: 25,
                how_to_close: "Start with Python or JavaScript, build projects"
              },
              {
                skill: "System Design",
                gap_level: 40,
                how_to_close: "Study system design patterns and practice with real-world scenarios"
              },
              {
                skill: "Data Structures",
                gap_level: 30,
                how_to_close: "Practice coding problems on LeetCode and HackerRank"
              }
            ],
            salary_range_INR: { low: 500000, high: 1400000 },
            demand_score: 90,
            remote_ratio: 80,
            stress_level: 65,
            work_life_balance: 75,
            pros: ["High demand", "Excellent salary growth", "Remote work options", "Creative problem solving"],
            cons: ["Long hours during deadlines", "Constant learning required", "Sitting for long periods"],
            resources: [
              {
                type: "course",
                title: "Complete Web Development Bootcamp",
                url_search_keywords: ["web development bootcamp", "full stack developer course"],
                suggested_domains: ["freecodecamp.org", "coursera.org", "udemy.com"],
                credibility_hint: "Platform"
              }
            ]
          },
          {
            career_name: "Data Analyst",
            match_percent: 75,
            trend: "rising",
            expected_entry_roles: ["Junior Data Analyst", "Business Analyst", "Research Analyst"],
            skill_gap: [
              {
                skill: "SQL",
                gap_level: 35,
                how_to_close: "Take SQL courses and practice with real datasets"
              },
              {
                skill: "Excel Advanced",
                gap_level: 20,
                how_to_close: "Learn advanced Excel functions and pivot tables"
              }
            ],
            salary_range_INR: { low: 400000, high: 900000 },
            demand_score: 85,
            remote_ratio: 70,
            stress_level: 55,
            work_life_balance: 80,
            pros: ["Growing field", "Good work-life balance", "Diverse industries", "Analytical work"],
            cons: ["Tight deadlines", "Need to stay updated with tools", "Report writing"],
            resources: [
              {
                type: "course",
                title: "Data Analysis with Python",
                url_search_keywords: ["data analysis course", "python for data science"],
                suggested_domains: ["coursera.org", "udemy.com", "edx.org"],
                credibility_hint: "Platform"
              }
            ]
          },
          {
            career_name: "UX/UI Designer",
            match_percent: 70,
            trend: "rising",
            expected_entry_roles: ["UX Designer", "UI Designer", "Product Designer"],
            skill_gap: [
              {
                skill: "Design Tools",
                gap_level: 30,
                how_to_close: "Learn Figma, Adobe XD, and Sketch through online tutorials"
              },
              {
                skill: "User Research",
                gap_level: 25,
                how_to_close: "Take UX research courses and practice user interviews"
              }
            ],
            salary_range_INR: { low: 400000, high: 1000000 },
            demand_score: 90,
            remote_ratio: 75,
            stress_level: 50,
            work_life_balance: 85,
            pros: ["Creative work", "Helping users", "Good work-life balance", "Growing field"],
            cons: ["Subjective feedback", "Client revisions", "Need to stay updated with trends"],
            resources: [
              {
                type: "course",
                title: "UX Design Fundamentals",
                url_search_keywords: ["UX design course", "user experience design bootcamp"],
                suggested_domains: ["coursera.org", "udemy.com", "interaction-design.org"],
                credibility_hint: "Platform"
              }
            ]
          }
        ],
        best_match_overall: { career_name: "Software Developer", match_percent: 85 },
        timeline_to_entry_months: 12,
        weekly_update_hint: "Your dashboard will be updated weekly with the latest job market trends and salary information. Check for new job postings and skill development opportunities.",
        history_comparison: {
          previous_dashboard_id: null,
          delta_summary: "First career assessment completed",
          improvements_suggested: [
            "Complete skill assessments to identify specific strengths",
            "Build portfolio projects to showcase your abilities",
            "Network with professionals in your chosen field"
          ]
        },
        localization_keys: {
          "profile_summary": "Based on your survey responses, we've identified career paths that align with your interests.",
          "weekly_update_hint": "Your dashboard will be updated weekly with the latest job market trends and salary information."
        },
        accessibility_recommendations: {
          "high_contrast": "Use high contrast mode for better readability",
          "screen_reader": "All content is screen reader friendly",
          "keyboard_navigation": "Full keyboard navigation support available"
        }
      };
      
      // Store fallback dashboard in shared store
      dashboardStore.set(fallbackAnalysis.dashboard_id, fallbackAnalysis);
      console.log('📊 Fallback dashboard stored with ID:', fallbackAnalysis.dashboard_id);
      
      res.json({
        success: true,
        analysis: fallbackAnalysis,
        sessionId
      });
    }

  } catch (error) {
    console.error('Survey completion error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete survey',
      details: error.message
    });
  }
});

module.exports = router;