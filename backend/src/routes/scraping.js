const express = require('express');
const router = express.Router();
const WebScrapingService = require('../services/WebScrapingService');

const scrapingService = new WebScrapingService();

// GET /api/scraping/scholarships/:careerName - Get scholarships for a career
router.get('/scholarships/:careerName', async (req, res) => {
  try {
    const { careerName } = req.params;
    
    console.log(`📚 Fetching scholarships for: ${careerName}`);
    
    const scholarships = await scrapingService.scrapeScholarships(careerName);
    
    res.json({
      success: true,
      careerName,
      scholarships,
      count: scholarships.length,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching scholarships:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch scholarships',
      message: error.message
    });
  }
});

// GET /api/scraping/courses/:careerName - Get courses for a career
router.get('/courses/:careerName', async (req, res) => {
  try {
    const { careerName } = req.params;
    
    console.log(`🎓 Fetching courses for: ${careerName}`);
    
    const courses = await scrapingService.scrapeCourses(careerName);
    
    res.json({
      success: true,
      careerName,
      courses,
      count: courses.length,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch courses',
      message: error.message
    });
  }
});

// GET /api/scraping/career-info/:careerName - Get career information
router.get('/career-info/:careerName', async (req, res) => {
  try {
    const { careerName } = req.params;
    
    console.log(`ℹ️ Fetching career info for: ${careerName}`);
    
    const careerInfo = await scrapingService.scrapeCareerInfo(careerName);
    
    res.json({
      success: true,
      careerName,
      careerInfo,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching career info:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch career information',
      message: error.message
    });
  }
});

// GET /api/scraping/educational-resources/:careerName - Get educational resources
router.get('/educational-resources/:careerName', async (req, res) => {
  try {
    const { careerName } = req.params;
    
    console.log(`📖 Fetching educational resources for: ${careerName}`);
    
    const resources = await scrapingService.scrapeEducationalResources(careerName);
    
    res.json({
      success: true,
      careerName,
      resources,
      count: resources.length,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching educational resources:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch educational resources',
      message: error.message
    });
  }
});

// GET /api/scraping/career-data/:careerName - Get comprehensive career data
router.get('/career-data/:careerName', async (req, res) => {
  try {
    const { careerName } = req.params;
    
    console.log(`🚀 Fetching comprehensive career data for: ${careerName}`);
    
    const careerData = await scrapingService.getCareerData(careerName);
    
    if (!careerData) {
      return res.status(404).json({
        success: false,
        error: 'Career data not found',
        message: 'Unable to fetch data for this career'
      });
    }
    
    res.json({
      success: true,
      ...careerData
    });

  } catch (error) {
    console.error('Error fetching career data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch career data',
      message: error.message
    });
  }
});

// POST /api/scraping/batch - Get data for multiple careers
router.post('/batch', async (req, res) => {
  try {
    const { careers } = req.body;
    
    if (!careers || !Array.isArray(careers)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request',
        message: 'Careers array is required'
      });
    }
    
    console.log(`🔄 Batch scraping for ${careers.length} careers`);
    
    const results = [];
    
    for (const career of careers) {
      try {
        const careerData = await scrapingService.getCareerData(career);
        if (careerData) {
          results.push(careerData);
        }
      } catch (error) {
        console.log(`⚠️ Error scraping ${career}:`, error.message);
        results.push({
          careerName: career,
          error: error.message,
          scholarships: [],
          courses: [],
          careerInfo: null,
          educationalResources: []
        });
      }
    }
    
    res.json({
      success: true,
      results,
      count: results.length,
      scrapedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in batch scraping:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to perform batch scraping',
      message: error.message
    });
  }
});

module.exports = router;

