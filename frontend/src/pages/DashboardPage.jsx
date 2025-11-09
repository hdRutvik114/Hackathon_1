import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useSurveyStore from '../store/surveyStore';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  ScatterChart, Scatter, ComposedChart, ReferenceLine
} from 'recharts';
import { dashboardAPI, userAPI, scrapingAPI } from '../services/api';
import CareerPathGuide from '../components/career/CareerPathGuide';
import CareerMap from '../components/career/CareerMap';
import SkillProgressionTracker from '../components/career/SkillProgressionTracker';

const DashboardPage = () => {
  const { t } = useTranslation();
  const { currentDashboard, surveyAnswers, surveyStatus, userId, clearSurvey } = useSurveyStore();
  const { getAccessibilityClasses, getTextColor, getBackgroundColor, getGradientColor, getLayoutColor } = useAccessibilityColors();
  const [isLoading, setIsLoading] = useState(true);
  const [sliderValues, setSliderValues] = useState({
    creativityVsLogic: 50,
    moneyVsImpact: 50,
    stabilityVsGrowth: 50
  });
  const [filteredCareers, setFilteredCareers] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);
  const [userHistory, setUserHistory] = useState([]);
  const [marketData, setMarketData] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [scrapedData, setScrapedData] = useState({});
  const [isScraping, setIsScraping] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [favoriteCareers, setFavoriteCareers] = useState([]);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [careersToCompare, setCareersToCompare] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    minSalary: 0,
    maxSalary: 2000000,
    minDemand: 0,
    maxDemand: 100,
    workLifeBalance: 0,
    remoteWork: 0,
    stressLevel: 100
  });

  // Market analysis data
  const generateMarketData = (careers) => {
    if (!careers || careers.length === 0) return null;
    
    return {
      salaryTrends: careers.map(career => ({
        career: career.career_name,
        current: career.salary_range_INR?.high || 0,
        projected: Math.round((career.salary_range_INR?.high || 0) * 1.15),
        growth: career.demand_score || 0
      })),
      demandAnalysis: careers.map(career => ({
        career: career.career_name,
        demand: career.demand_score || 0,
        remote: career.remote_ratio || 0,
        stress: career.stress_level || 0,
        balance: career.work_life_balance || 0
      })),
      skillDistribution: careers.reduce((acc, career) => {
        if (career.skill_gap) {
          career.skill_gap.forEach(skill => {
            const existing = acc.find(s => s.skill === skill.skill);
            if (existing) {
              existing.gap += skill.gap_level;
              existing.count += 1;
            } else {
              acc.push({
                skill: skill.skill,
                gap: skill.gap_level,
                count: 1
              });
            }
          });
        }
        return acc;
      }, []).map(skill => ({
        skill: skill.skill,
        averageGap: Math.round(skill.gap / skill.count),
        count: skill.count
      })),
      marketTrends: [
        { month: 'Jan', tech: 85, healthcare: 78, finance: 72, education: 65 },
        { month: 'Feb', tech: 87, healthcare: 80, finance: 74, education: 67 },
        { month: 'Mar', tech: 89, healthcare: 82, finance: 76, education: 69 },
        { month: 'Apr', tech: 91, healthcare: 84, finance: 78, education: 71 },
        { month: 'May', tech: 93, healthcare: 86, finance: 80, education: 73 },
        { month: 'Jun', tech: 95, healthcare: 88, finance: 82, education: 75 }
      ]
    };
  };

  // Fallback data for demonstration
  const fallbackDashboard = {
    user_id: "demo_user",
    timestamp: new Date().toISOString(),
    profile_summary: "You are a creative and analytical individual with strong interest in technology and problem-solving. Your responses indicate a preference for stable, well-paying careers with opportunities for growth and impact.",
    recommended_careers: [
      {
        career_name: "Software Engineer",
        match_percent: 85,
        trend: "rising",
        expected_entry_roles: ["Junior Developer", "Frontend Developer", "Backend Developer"],
        skill_gap: [
          { skill: "Python Programming", gap_level: 30, how_to_close: "Take online Python courses and build projects" },
          { skill: "System Design", gap_level: 60, how_to_close: "Study system design patterns and practice with real-world scenarios" },
          { skill: "Data Structures", gap_level: 40, how_to_close: "Practice coding problems on LeetCode and HackerRank" }
        ],
        salary_range_INR: { low: 600000, high: 1500000 },
        demand_score: 90,
        remote_ratio: 80,
        stress_level: 60,
        work_life_balance: 70,
        pros: ["High salary potential", "Remote work options", "Continuous learning", "High demand"],
        cons: ["Long hours sometimes", "Constant technology changes", "Competitive field"],
        resources: [
          { type: "course", title: "Complete Python Bootcamp", url_search_keywords: ["python bootcamp", "python course"], suggested_domains: ["udemy.com", "coursera.org"], credibility_hint: "Highly rated" },
          { type: "scholarship", title: "Tech Scholarship Program", url_search_keywords: ["tech scholarship", "programming scholarship"], suggested_domains: ["nptel.ac.in", "swayam.gov.in"], credibility_hint: "Government sponsored" }
        ]
      },
      {
        career_name: "Data Scientist",
        match_percent: 78,
        trend: "rising",
        expected_entry_roles: ["Junior Data Analyst", "Data Science Intern", "Business Analyst"],
        skill_gap: [
          { skill: "Machine Learning", gap_level: 50, how_to_close: "Take ML courses and work on Kaggle projects" },
          { skill: "Statistics", gap_level: 35, how_to_close: "Study statistical concepts and practice with real datasets" }
        ],
        salary_range_INR: { low: 800000, high: 2000000 },
        demand_score: 85,
        remote_ratio: 70,
        stress_level: 55,
        work_life_balance: 75,
        pros: ["High earning potential", "Growing field", "Diverse applications", "Remote friendly"],
        cons: ["Requires strong math skills", "Competitive", "Need to stay updated"],
        resources: [
          { type: "course", title: "Data Science Specialization", url_search_keywords: ["data science course", "machine learning"], suggested_domains: ["coursera.org", "edx.org"], credibility_hint: "University level" }
        ]
      },
      {
        career_name: "UX Designer",
        match_percent: 72,
        trend: "stable",
        expected_entry_roles: ["Junior UX Designer", "UI/UX Intern", "Product Designer"],
        skill_gap: [
          { skill: "Figma", gap_level: 25, how_to_close: "Practice with Figma tutorials and design projects" },
          { skill: "User Research", gap_level: 40, how_to_close: "Learn research methods and conduct user interviews" }
        ],
        salary_range_INR: { low: 500000, high: 1200000 },
        demand_score: 80,
        remote_ratio: 85,
        stress_level: 45,
        work_life_balance: 80,
        pros: ["Creative work", "Good work-life balance", "High demand", "Remote friendly"],
        cons: ["Subjective feedback", "Need to justify design decisions", "Competitive portfolio"],
        resources: [
          { type: "course", title: "UX Design Bootcamp", url_search_keywords: ["ux design course", "ui ux bootcamp"], suggested_domains: ["generalassemb.ly", "springboard.com"], credibility_hint: "Industry recognized" }
        ]
      }
    ],
    best_match_overall: { career_name: "Software Engineer", match_percent: 85 },
    timeline_to_entry_months: 12,
    weekly_update_hint: "Your dashboard will be updated weekly with the latest job market trends and salary information.",
    history_comparison: {
      previous_dashboard_id: null,
      delta_summary: "This is your first career assessment. Complete more surveys to track your progress over time.",
      improvements_suggested: ["Focus on building technical skills", "Consider taking online courses", "Build a portfolio of projects"]
    }
  };

  // Fetch dashboard data from API
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔄 Fetching dashboard data for user:', userId);
      
      // Try to get dashboard from store first
      if (currentDashboard) {
        console.log('✅ Using dashboard from store');
        setDashboardData(currentDashboard);
        return;
      }
      
      // If no dashboard in store, try to fetch from API
      if (userId) {
        console.log('📡 Fetching dashboard from API');
        const response = await dashboardAPI.get(userId);
        console.log('📥 Dashboard API response:', response);
        
        if (response.dashboard) {
          setDashboardData(response.dashboard);
        } else {
          console.log('⚠️ No dashboard found for user');
          setDashboardData(null);
        }
      } else {
        console.log('⚠️ No user ID available');
        setDashboardData(null);
      }
    } catch (error) {
      console.error('❌ Error fetching dashboard:', error);
      setError(error.message);
      setDashboardData(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch user history for comparison
  const fetchUserHistory = async () => {
    if (!userId) return;
    
    try {
      console.log('🔄 Fetching user history for user:', userId);
      const history = await userAPI.getHistory(userId, 10, 0);
      console.log('📥 User history response:', history);
      setUserHistory(history.history || []);
    } catch (error) {
      console.error('❌ Error fetching user history:', error);
    }
  };

  // Fetch scraped data for a specific career
  const fetchCareerScrapedData = async (careerName) => {
    try {
      console.log(`🔍 Fetching scraped data for: ${careerName}`);
      setIsScraping(true);
      
      const data = await scrapingAPI.getCareerData(careerName);
      
      if (data) {
        setScrapedData(prev => ({
          ...prev,
          [careerName]: data
        }));
        console.log(`✅ Scraped data for ${careerName}:`, data);
      }
    } catch (error) {
      console.error(`❌ Error fetching scraped data for ${careerName}:`, error);
    } finally {
      setIsScraping(false);
    }
  };

  // Fetch scraped data for all recommended careers
  const fetchAllScrapedData = async () => {
    if (!displayData?.recommended_careers) return;
    
    try {
      console.log('🔄 Fetching scraped data for all careers');
      setIsScraping(true);
      
      const careerNames = displayData.recommended_careers.map(career => career.career_name);
      const batchData = await scrapingAPI.batchScrape(careerNames);
      
      if (batchData.results) {
        const scrapedDataMap = {};
        batchData.results.forEach(result => {
          if (result.careerName) {
            scrapedDataMap[result.careerName] = result;
          }
        });
        setScrapedData(scrapedDataMap);
        console.log('✅ Batch scraped data:', scrapedDataMap);
      }
    } catch (error) {
      console.error('❌ Error fetching batch scraped data:', error);
    } finally {
      setIsScraping(false);
    }
  };

  // Get scraped data for a specific career
  const getCareerScrapedData = (careerName) => {
    return scrapedData[careerName] || null;
  };

  // Use real dashboard data or fallback for demonstration
  const displayData = dashboardData || fallbackDashboard;

  // Load dashboard data on component mount
  useEffect(() => {
    fetchDashboardData();
    fetchUserHistory();
  }, [userId]);

  // Fetch scraped data when dashboard data is available
  useEffect(() => {
    if (displayData?.recommended_careers && displayData.recommended_careers.length > 0) {
      // Fetch scraped data for the first career initially
      const firstCareer = displayData.recommended_careers[0];
      if (firstCareer && !scrapedData[firstCareer.career_name]) {
        fetchCareerScrapedData(firstCareer.career_name);
      }
    }
  }, [dashboardData]);

  // Generate market data when dashboard data changes
  useEffect(() => {
    if (displayData?.recommended_careers) {
      const market = generateMarketData(displayData.recommended_careers);
      setMarketData(market);
    }
  }, [dashboardData]);

  // Update filtered careers when slider values change
  useEffect(() => {
    if (displayData?.recommended_careers) {
      const updatedCareers = displayData.recommended_careers.map(career => {
        // Calculate adjusted match percentage based on slider values
        let adjustedMatch = career.match_percent;
        
        // Simulate career attributes based on career type
        const careerAttributes = {
          'Software Engineer': { creativity: 60, logic: 90, salary: 85, impact: 70, stability: 80, growth: 90 },
          'Data Scientist': { creativity: 70, logic: 95, salary: 90, impact: 80, stability: 75, growth: 85 },
          'UX Designer': { creativity: 95, logic: 60, salary: 70, impact: 85, stability: 70, growth: 80 }
        };
        
        const attributes = careerAttributes[career.career_name] || { creativity: 50, logic: 50, salary: 50, impact: 50, stability: 50, growth: 50 };
        
        // Adjust based on creativity vs logic preference
        const creativityWeight = sliderValues.creativityVsLogic / 100;
        const logicWeight = 1 - creativityWeight;
        
        // Adjust based on money vs impact preference
        const moneyWeight = sliderValues.moneyVsImpact / 100;
        const impactWeight = 1 - moneyWeight;
        
        // Adjust based on stability vs growth preference
        const stabilityWeight = sliderValues.stabilityVsGrowth / 100;
        const growthWeight = 1 - stabilityWeight;
        
        // Calculate weighted score
        const weightedScore = (
          creativityWeight * attributes.creativity +
          logicWeight * attributes.logic +
          moneyWeight * attributes.salary +
          impactWeight * attributes.impact +
          stabilityWeight * attributes.stability +
          growthWeight * attributes.growth
        ) / 6;
        
        // Apply adjustment to match percentage
        adjustedMatch = Math.round(adjustedMatch * (0.7 + 0.3 * (weightedScore / 100)));
        
        return {
          ...career,
          adjusted_match_percent: Math.min(100, Math.max(0, adjustedMatch))
        };
      });
      
      // Sort by adjusted match percentage
      updatedCareers.sort((a, b) => b.adjusted_match_percent - a.adjusted_match_percent);
      setFilteredCareers(updatedCareers);
    }
  }, [dashboardData, sliderValues]);

  useEffect(() => {
    console.group('📊 DASHBOARD PAGE - LOADING');
    console.log('Dashboard State:', {
      hasDashboard: !!currentDashboard,
      usingFallback: !currentDashboard,
      surveyAnswers: surveyAnswers.length,
      surveyStatus,
      dashboardKeys: displayData ? Object.keys(displayData) : []
    });
    
    // Simulate loading time for better UX
    const timer = setTimeout(() => {
      console.log('✅ Dashboard loading simulation complete');
      setIsLoading(false);
      console.groupEnd();
    }, 1500);
    
    return () => {
      clearTimeout(timer);
      console.groupEnd();
    };
  }, [currentDashboard, surveyAnswers, surveyStatus, dashboardData]);

  const handleSliderChange = (sliderName, value) => {
    setSliderValues(prev => ({
      ...prev,
      [sliderName]: value
    }));
  };

  // Enhanced utility functions
  const toggleFavorite = (careerName) => {
    setFavoriteCareers(prev => 
      prev.includes(careerName) 
        ? prev.filter(name => name !== careerName)
        : [...prev, careerName]
    );
  };

  const toggleComparison = (careerName) => {
    if (careersToCompare.includes(careerName)) {
      setCareersToCompare(prev => prev.filter(name => name !== careerName));
    } else if (careersToCompare.length < 3) {
      setCareersToCompare(prev => [...prev, careerName]);
    }
  };

  const applyAdvancedFilters = (careers) => {
    return careers.filter(career => {
      const salary = career.salary_range_INR?.high || 0;
      const demand = career.demand_score || 0;
      const workLife = career.work_life_balance || 0;
      const remote = career.remote_ratio || 0;
      const stress = career.stress_level || 0;

      return (
        salary >= filterOptions.minSalary &&
        salary <= filterOptions.maxSalary &&
        demand >= filterOptions.minDemand &&
        demand <= filterOptions.maxDemand &&
        workLife >= filterOptions.workLifeBalance &&
        remote >= filterOptions.remoteWork &&
        stress <= filterOptions.stressLevel
      );
    });
  };

  const getCareerInsights = (career) => {
    const insights = [];
    
    if (career.demand_score > 80) {
      insights.push({ type: 'high-demand', text: 'High demand field', color: 'green' });
    }
    if (career.remote_ratio > 70) {
      insights.push({ type: 'remote-friendly', text: 'Remote work friendly', color: 'blue' });
    }
    if (career.work_life_balance > 80) {
      insights.push({ type: 'work-life', text: 'Great work-life balance', color: 'purple' });
    }
    if (career.salary_range_INR?.high > 1000000) {
      insights.push({ type: 'high-salary', text: 'High earning potential', color: 'yellow' });
    }
    
    return insights;
  };

  // Handle resource clicks - open search in new tab
  const handleResourceClick = (resource) => {
    console.log('🔗 Resource clicked:', resource);
    
    if (resource.url_search_keywords && resource.url_search_keywords.length > 0) {
      // Create search query from keywords
      const searchQuery = resource.url_search_keywords.join(' ');
      
      // Use suggested domains if available
      if (resource.suggested_domains && resource.suggested_domains.length > 0) {
        const domain = resource.suggested_domains[0];
        const searchUrl = `https://www.google.com/search?q=site:${domain}+${encodeURIComponent(searchQuery)}`;
        window.open(searchUrl, '_blank');
      } else {
        // General Google search
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
        window.open(searchUrl, '_blank');
      }
    }
  };

  // Handle course search
  const handleCourseSearch = (careerName) => {
    const searchQuery = `${careerName} course online learning`;
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
    window.open(searchUrl, '_blank');
  };

  // Handle scholarship search
  const handleScholarshipSearch = (careerName) => {
    const searchQuery = `${careerName} scholarship India education funding`;
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
    window.open(searchUrl, '_blank');
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gray-50 flex items-center justify-center"
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-textSecondary">Generating your career dashboard...</p>
        </div>
      </motion.div>
    );
  }

  // Check if user has completed a survey
  const hasCompletedSurvey = surveyStatus === 'completed';
  const hasSurveyAnswers = surveyAnswers && surveyAnswers.length > 0;
  const hasDashboardData = displayData || currentDashboard;

  // Debug logging
  console.log('🔍 DashboardPage State Check:', {
    surveyStatus,
    hasCompletedSurvey,
    hasSurveyAnswers,
    hasDashboardData,
    displayData: !!displayData,
    currentDashboard: !!currentDashboard,
    isLoading,
    error: !!error
  });

  // Show empty state if no survey completed and no dashboard data
  if (!hasCompletedSurvey && !hasSurveyAnswers && !displayData) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20"
          >
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-6">
              {t('dashboard.emptyState.title')}
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              {t('dashboard.emptyState.description')}
            </p>
            
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-8 border border-blue-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">{t('dashboard.emptyState.whatYouGet')}</h2>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${getBackgroundColor('primary')} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <span className="text-white text-sm">🎯</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{t('dashboard.emptyState.features.careerMatch')}</h3>
                    <p className="text-sm text-gray-600">{t('dashboard.emptyState.features.careerMatchDesc')}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${getBackgroundColor('success')} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <span className="text-white text-sm">📊</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{t('dashboard.emptyState.features.marketAnalysis')}</h3>
                    <p className="text-sm text-gray-600">{t('dashboard.emptyState.features.marketAnalysisDesc')}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${getBackgroundColor('secondary')} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <span className="text-white text-sm">📚</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{t('dashboard.emptyState.features.resources')}</h3>
                    <p className="text-sm text-gray-600">{t('dashboard.emptyState.features.resourcesDesc')}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block"
            >
            <a
              href="/survey"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center space-x-3"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span>{t('dashboard.emptyState.startSurvey')}</span>
            </a>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // Show loading state if survey is completed but dashboard is still loading
  if (hasCompletedSurvey && !displayData && isLoading) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`min-h-screen ${getLayoutColor('section')} py-12`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-textPrimary mb-4">
              {t('dashboard.loading.title')}
          </h1>
            <p className="text-xl text-textSecondary mb-8">
              {t('dashboard.loading.description')}
          </p>
        </div>
        </div>
      </motion.div>
    );
  }

  // If survey is completed but no dashboard data, show error state
  if (hasCompletedSurvey && !displayData && !isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20"
          >
            <div className="w-24 h-24 bg-gradient-to-r from-red-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-6">
              {t('dashboard.error.title')}
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              {t('dashboard.error.description')}
            </p>
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block"
            >
              <button
                onClick={fetchDashboardData}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center space-x-3"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{t('dashboard.error.retry')}</span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
        className={`min-h-screen ${getLayoutColor('gradient')}`}
    >
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Enhanced Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 mb-12"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center shadow-xl">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
                  {t('dashboard.title')}
                </h1>
                <p className="text-xl text-gray-600 font-medium mb-2">
                  {t('dashboard.subtitle')}
                </p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{displayData?.recommended_careers?.length || 0} Career Matches</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{displayData?.timeline_to_entry_months || 0} months to entry</span>
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 shadow-sm"
                >
                  <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-red-700 text-sm font-medium">Error: {error}</span>
                  </div>
                </motion.div>
              )}
              
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    clearSurvey();
                    window.location.href = '/survey';
                  }}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span className="font-semibold">New Survey</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setComparisonMode(!comparisonMode)}
                  className={`px-6 py-3 rounded-xl transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl ${
                    comparisonMode 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                      : 'bg-white/80 text-gray-700 hover:bg-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span className="font-semibold">Compare</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={fetchDashboardData}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <motion.div
                    animate={{ rotate: isLoading ? 360 : 0 }}
                    transition={{ duration: 1, repeat: isLoading ? Infinity : 0 }}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </motion.div>
                  <span className="font-semibold">{isLoading ? t('common.loading') : t('common.refresh')}</span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-2 mb-8"
        >
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z' },
              { id: 'careers', label: 'Career Matches', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6' },
              { id: 'analytics', label: 'Market Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
              { id: 'resources', label: 'Resources', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
              { id: 'insights', label: 'Career Insights', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-200 font-semibold ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                </svg>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
        {/* Profile Summary */}
            {displayData.profile_summary && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 hover:shadow-3xl transition-all duration-300"
              >
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mr-6 shadow-xl">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
                      {t('dashboard.profileSummary.title')}
                    </h2>
                    <p className="text-xl text-gray-600 font-medium">
                      {t('dashboard.profileSummary.subtitle')}
            </p>
          </div>
                </div>
                <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-8 rounded-3xl border border-gray-100">
                  <p className="text-gray-700 text-xl leading-relaxed font-medium">
                    {displayData.profile_summary}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Quick Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {[
                {
                  title: 'Career Matches',
                  value: displayData?.recommended_careers?.length || 0,
                  icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6',
                  color: 'from-blue-500 to-indigo-600'
                },
                {
                  title: 'Timeline to Entry',
                  value: `${displayData?.timeline_to_entry_months || 0} months`,
                  icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
                  color: 'from-green-500 to-emerald-600'
                },
                {
                  title: 'Best Match',
                  value: `${displayData?.best_match_overall?.match_percent || 0}%`,
                  icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
                  color: 'from-purple-500 to-pink-600'
                },
                {
                  title: 'Survey Responses',
                  value: surveyAnswers.length,
                  icon: 'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                  color: 'from-orange-500 to-red-600'
                }
              ].map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                  className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                      </svg>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                      <div className="text-sm text-gray-600 font-medium">{stat.title}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Careers Tab */}
        {activeTab === 'careers' && (
          <div className="space-y-8">
            {/* Advanced Filters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Career Filters</h3>
                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                  </svg>
                  <span>Advanced Filters</span>
                </button>
              </div>

              {showAdvancedFilters && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Salary Range (₹)</label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        value={filterOptions.minSalary}
                        onChange={(e) => setFilterOptions(prev => ({ ...prev, minSalary: parseInt(e.target.value) || 0 }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Min"
                      />
                      <input
                        type="number"
                        value={filterOptions.maxSalary}
                        onChange={(e) => setFilterOptions(prev => ({ ...prev, maxSalary: parseInt(e.target.value) || 2000000 }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Demand Score</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filterOptions.minDemand}
                      onChange={(e) => setFilterOptions(prev => ({ ...prev, minDemand: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0</span>
                      <span>{filterOptions.minDemand}%</span>
                      <span>100</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Work-Life Balance</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filterOptions.workLifeBalance}
                      onChange={(e) => setFilterOptions(prev => ({ ...prev, workLifeBalance: parseInt(e.target.value) }))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0</span>
                      <span>{filterOptions.workLifeBalance}%</span>
                      <span>100</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Career Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
              {applyAdvancedFilters(filteredCareers).map((career, index) => {
                const insights = getCareerInsights(career);
                const isFavorite = favoriteCareers.includes(career.career_name);
                const isSelected = careersToCompare.includes(career.career_name);
                
                return (
                  <motion.div
                    key={career.career_name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + index * 0.1 }}
                    className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="p-8">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">{career.career_name}</h3>
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <div className={`w-3 h-3 ${getBackgroundColor('success')} rounded-full`}></div>
                              <span className="text-sm text-gray-600">{career.trend}</span>
                            </div>
                            <div className={`text-2xl font-bold ${getTextColor('primary')}`}>
                              {career.adjusted_match_percent || career.match_percent}%
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => toggleFavorite(career.career_name)}
                            className={`p-2 rounded-xl transition-colors ${
                              isFavorite ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                            }`}
                          >
                            <svg className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                          </button>
                          {comparisonMode && (
                            <button
                              onClick={() => toggleComparison(career.career_name)}
                              disabled={!isSelected && careersToCompare.length >= 3}
                              className={`p-2 rounded-xl transition-colors ${
                                isSelected 
                                  ? 'text-purple-500 bg-purple-50' 
                                  : careersToCompare.length >= 3 
                                    ? 'text-gray-300 cursor-not-allowed' 
                                    : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                              }`}
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Insights */}
                      {insights.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {insights.map((insight, idx) => (
                            <span
                              key={idx}
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                insight.color === 'green' ? 'bg-green-100 text-green-800' :
                                insight.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                                insight.color === 'purple' ? 'bg-purple-100 text-purple-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {insight.text}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="text-center p-4 bg-gray-50 rounded-2xl">
                          <div className="text-2xl font-bold text-gray-900">
                            ₹{(career.salary_range_INR?.high / 100000).toFixed(1)}L
                          </div>
                          <div className="text-sm text-gray-600">Max Salary</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-2xl">
                          <div className="text-2xl font-bold text-gray-900">{career.demand_score}%</div>
                          <div className="text-sm text-gray-600">Demand</div>
                        </div>
                      </div>

                      {/* Skills Gap */}
                      {career.skill_gap && career.skill_gap.length > 0 && (
                        <div className="mb-6">
                          <h4 className="text-lg font-semibold text-gray-900 mb-3">Key Skills to Develop</h4>
                          <div className="space-y-2">
                            {career.skill_gap.slice(0, 3).map((skill, idx) => (
                              <div key={idx} className="flex items-center justify-between">
                                <span className="text-sm text-gray-700">{skill.skill}</span>
                                <div className="flex items-center space-x-2">
                                  <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-gradient-to-r from-red-500 to-yellow-500 rounded-full"
                                      style={{ width: `${skill.gap_level}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs text-gray-500">{skill.gap_level}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Resources */}
                      {career.resources && career.resources.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-3">Resources</h4>
                          <div className="space-y-2">
                            {career.resources.slice(0, 2).map((resource, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleResourceClick(resource)}
                                className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
                              >
                                <div className="font-medium text-blue-900">{resource.title}</div>
                                <div className="text-sm text-blue-700">{resource.type}</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Market Analysis Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Salary Trends */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Salary Trends</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={marketData?.salaryTrends || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="career" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`₹${(value / 100000).toFixed(1)}L`, 'Salary']} />
                      <Bar dataKey="current" fill="#3B82F6" name="Current" />
                      <Bar dataKey="projected" fill="#10B981" name="Projected" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Demand Analysis */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Demand Analysis</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={marketData?.demandAnalysis || []}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="career" />
                      <PolarRadiusAxis />
                      <Radar dataKey="demand" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                      <Radar dataKey="remote" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Career Comparison */}
            {careersToCompare.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Career Comparison</h3>
                  <button
                    onClick={() => setCareersToCompare([])}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-4 px-2 font-semibold text-gray-900">Career</th>
                        <th className="text-center py-4 px-2 font-semibold text-gray-900">Match %</th>
                        <th className="text-center py-4 px-2 font-semibold text-gray-900">Salary</th>
                        <th className="text-center py-4 px-2 font-semibold text-gray-900">Demand</th>
                        <th className="text-center py-4 px-2 font-semibold text-gray-900">Work-Life</th>
                        <th className="text-center py-4 px-2 font-semibold text-gray-900">Remote</th>
                      </tr>
                    </thead>
                    <tbody>
                      {careersToCompare.map((careerName) => {
                        const career = filteredCareers.find(c => c.career_name === careerName);
                        if (!career) return null;
                        return (
                          <tr key={careerName} className="border-b border-gray-100">
                            <td className="py-4 px-2">
                              <div className="font-medium text-gray-900">{career.career_name}</div>
                              <div className="text-sm text-gray-500">{career.trend}</div>
                            </td>
                            <td className="text-center py-4 px-2">
                              <div className={`text-2xl font-bold ${getTextColor('primary')}`}>
                                {career.adjusted_match_percent || career.match_percent}%
                              </div>
                            </td>
                            <td className="text-center py-4 px-2">
                              <div className="font-medium text-gray-900">
                                ₹{(career.salary_range_INR?.high / 100000).toFixed(1)}L
                              </div>
                            </td>
                            <td className="text-center py-4 px-2">
                              <div className="font-medium text-gray-900">{career.demand_score}%</div>
                            </td>
                            <td className="text-center py-4 px-2">
                              <div className="font-medium text-gray-900">{career.work_life_balance}%</div>
                            </td>
                            <td className="text-center py-4 px-2">
                              <div className="font-medium text-gray-900">{career.remote_ratio}%</div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* Skills Gap Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Skills Gap Analysis</h3>
              <div className="space-y-6">
                {filteredCareers.slice(0, 3).map((career, index) => (
                  <div key={career.career_name} className="border border-gray-200 rounded-2xl p-6">
                    <h4 className="text-xl font-semibold text-gray-900 mb-4">{career.career_name}</h4>
                    {career.skill_gap && career.skill_gap.length > 0 ? (
                      <div className="space-y-3">
                        {career.skill_gap.map((skill, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-gray-700 font-medium">{skill.skill}</span>
                            <div className="flex items-center space-x-3">
                              <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-red-500 to-yellow-500 rounded-full transition-all duration-500"
                                  style={{ width: `${skill.gap_level}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-600 w-12 text-right">
                                {skill.gap_level}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">No skill gap data available</p>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <div className="space-y-8">
            {/* Scholarships */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-3xl font-bold text-gray-900">Scholarships & Financial Aid</h3>
                <button
                  onClick={() => fetchScrapedData('scholarships')}
                  disabled={isScraping}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isScraping ? 'Loading...' : 'Refresh'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(scrapedData.scholarships || []).map((scholarship, index) => (
                  <div key={index} className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-6 border border-blue-200">
                    <h4 className="text-xl font-bold text-gray-900 mb-3">{scholarship.title}</h4>
                    <p className="text-gray-700 mb-4">{scholarship.description}</p>
            <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${getTextColor('primary')}`}>{scholarship.amount}</span>
                      <button
                        onClick={() => window.open(scholarship.url, '_blank')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Courses */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-3xl font-bold text-gray-900">Recommended Courses</h3>
                <button
                  onClick={() => fetchScrapedData('courses')}
                  disabled={isScraping}
                  className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {isScraping ? 'Loading...' : 'Refresh'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(scrapedData.courses || []).map((course, index) => (
                  <div key={index} className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl p-6 border border-green-200">
                    <h4 className="text-xl font-bold text-gray-900 mb-3">{course.title}</h4>
                    <p className="text-gray-700 mb-4">{course.description}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${getTextColor('success')}`}>{course.provider}</span>
                      <button
                        onClick={() => window.open(course.url, '_blank')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Enroll
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-8">
            {/* Career Path Guide */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <h3 className="text-3xl font-bold text-gray-900 mb-8">Career Path Guide</h3>
              <CareerPathGuide careers={filteredCareers} />
            </motion.div>

            {/* Career Map */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <h3 className="text-3xl font-bold text-gray-900 mb-8">Career Map</h3>
              <CareerMap careers={filteredCareers} />
            </motion.div>

            {/* Skill Progression Tracker */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <h3 className="text-3xl font-bold text-gray-900 mb-8">Skill Progression Tracker</h3>
              <SkillProgressionTracker careers={filteredCareers} />
            </motion.div>
          </div>
        )}

        {/* Best Match */}
        {displayData.best_match_overall && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-emerald-500 via-blue-600 to-purple-700 rounded-2xl shadow-2xl p-8 mb-8 text-white relative overflow-hidden hover:shadow-3xl transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full -translate-y-20 translate-x-20"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-10 rounded-full translate-y-16 -translate-x-16"></div>
            <div className="absolute top-1/2 left-1/2 w-24 h-24 bg-white opacity-5 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
              <div>
                    <h2 className="text-3xl font-bold">{t('dashboard.bestMatch.title')}</h2>
                    <p className="text-white/80 font-medium">{t('dashboard.bestMatch.subtitle')}</p>
                  </div>
              </div>
              <div className="text-right">
                  <div className="text-7xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                    {displayData.best_match_overall.match_percent}%
                </div>
                  <div className="text-white/80 font-semibold">{t('dashboard.bestMatch.compatibilityScore')}</div>
              </div>
            </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <h3 className="text-4xl font-bold mb-2">
                  {displayData.best_match_overall.career_name}
                </h3>
                <p className="text-xl text-white/90 font-medium mb-4">
                  {displayData.best_match_overall.match_percent}% Match
                </p>
                <p className="text-white/75 font-medium">{t('dashboard.bestMatch.basedOn')}</p>
          </div>
            </div>
          </motion.div>
        )}

        {/* Interactive Career Explorer Sliders */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-8 border border-white/20 hover:shadow-3xl transition-all duration-300"
        >
          <div className="flex items-center mb-6">
            <div className="w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
            </div>
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">{t('dashboard.careerExplorer.title')}</h2>
              <p className="text-gray-600 font-medium">{t('dashboard.careerExplorer.subtitle')}</p>
            </div>
          </div>
          <p className="text-gray-700 text-lg mb-8 font-medium">{t('dashboard.careerExplorer.description')}</p>
          
          <div className="space-y-10">
            {/* Creativity vs Logic */}
            <div className="bg-gradient-to-r from-pink-50 to-indigo-50 p-6 rounded-2xl border border-pink-100">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
                    </svg>
                  </div>
                  <span className="text-xl font-bold text-gray-800">{t('survey.sliders.creativity')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-xl font-bold text-gray-800">{t('survey.sliders.logic')}</span>
                  <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderValues.creativityVsLogic}
                  onChange={(e) => handleSliderChange('creativityVsLogic', parseInt(e.target.value))}
                  className="w-full h-4 bg-gradient-to-r from-pink-200 to-indigo-200 rounded-2xl appearance-none cursor-pointer slider-thumb"
                  style={{
                    background: `linear-gradient(to right, #EC4899 0%, #EC4899 ${sliderValues.creativityVsLogic}%, #6366F1 ${sliderValues.creativityVsLogic}%, #6366F1 100%)`
                  }}
                />
                <div className="flex justify-between text-sm font-semibold text-gray-600 mt-4">
                  <span className="bg-pink-100 px-3 py-1 rounded-full">{t('survey.sliders.creative')}</span>
                  <span className="bg-gray-100 px-4 py-1 rounded-full font-bold text-lg">{sliderValues.creativityVsLogic}%</span>
                  <span className="bg-indigo-100 px-3 py-1 rounded-full">{t('survey.sliders.analytical')}</span>
                </div>
              </div>
            </div>

            {/* Money vs Impact */}
            <div className="bg-gradient-to-r from-amber-50 to-emerald-50 p-6 rounded-2xl border border-amber-100">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <span className="text-xl font-bold text-gray-800">{t('survey.sliders.money')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-xl font-bold text-gray-800">{t('survey.sliders.impact')}</span>
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderValues.moneyVsImpact}
                  onChange={(e) => handleSliderChange('moneyVsImpact', parseInt(e.target.value))}
                  className="w-full h-4 bg-gradient-to-r from-amber-200 to-emerald-200 rounded-2xl appearance-none cursor-pointer slider-thumb"
                  style={{
                    background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${sliderValues.moneyVsImpact}%, #10B981 ${sliderValues.moneyVsImpact}%, #10B981 100%)`
                  }}
                />
                <div className="flex justify-between text-sm font-semibold text-gray-600 mt-4">
                  <span className="bg-amber-100 px-3 py-1 rounded-full">{t('survey.sliders.highSalary')}</span>
                  <span className="bg-gray-100 px-4 py-1 rounded-full font-bold text-lg">{sliderValues.moneyVsImpact}%</span>
                  <span className="bg-emerald-100 px-3 py-1 rounded-full">{t('survey.sliders.socialImpact')}</span>
                </div>
              </div>
            </div>

            {/* Stability vs Growth */}
            <div className="bg-gradient-to-r from-gray-50 to-purple-50 p-6 rounded-2xl border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-gray-500 to-gray-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <span className="text-xl font-bold text-gray-800">{t('survey.sliders.stability')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-xl font-bold text-gray-800">{t('survey.sliders.growth')}</span>
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderValues.stabilityVsGrowth}
                  onChange={(e) => handleSliderChange('stabilityVsGrowth', parseInt(e.target.value))}
                  className="w-full h-4 bg-gradient-to-r from-gray-200 to-purple-200 rounded-2xl appearance-none cursor-pointer slider-thumb"
                  style={{
                    background: `linear-gradient(to right, #6B7280 0%, #6B7280 ${sliderValues.stabilityVsGrowth}%, #8B5CF6 ${sliderValues.stabilityVsGrowth}%, #8B5CF6 100%)`
                  }}
                />
                <div className="flex justify-between text-sm font-semibold text-gray-600 mt-4">
                  <span className="bg-gray-100 px-3 py-1 rounded-full">{t('survey.sliders.jobSecurity')}</span>
                  <span className="bg-gray-100 px-4 py-1 rounded-full font-bold text-lg">{sliderValues.stabilityVsGrowth}%</span>
                  <span className="bg-purple-100 px-3 py-1 rounded-full">{t('survey.sliders.fastGrowth')}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recommended Careers with Enhanced Features */}
        {(filteredCareers.length > 0 ? filteredCareers : displayData.recommended_careers) && (filteredCareers.length > 0 ? filteredCareers : displayData.recommended_careers).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-8 border border-white/20 hover:shadow-3xl transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">{t('dashboard.recommendedCareers.title')}</h2>
                  <p className="text-gray-600 font-medium">{t('dashboard.recommendedCareers.subtitle')}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-800">
                  {(filteredCareers.length > 0 ? filteredCareers : displayData.recommended_careers).length}
                </div>
                <div className="text-sm text-gray-600 font-medium">{t('dashboard.recommendedCareers.careerOptions')}</div>
              </div>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {(filteredCareers.length > 0 ? filteredCareers : displayData.recommended_careers).map((career, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 hover:border-blue-300/50 hover:bg-white group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                      <h3 className={`text-2xl font-bold text-gray-900 mb-2 group-hover:${getTextColor('primary')} transition-colors`}>
                      {career.career_name}
                    </h3>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-sm text-gray-600 font-medium">{t('dashboard.recommendedCareers.activeField')}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        {career.adjusted_match_percent || career.match_percent}%
                      </div>
                      <div className="text-sm text-gray-600 font-medium">{t('dashboard.recommendedCareers.matchScore')}</div>
                    </div>
                  </div>
                  
                  {/* Trend Badge */}
                  {career.trend && (
                    <div className="mb-4">
                      <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold shadow-sm ${
                        career.trend === 'rising' ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200' :
                        career.trend === 'stable' ? 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200' :
                        'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200'
                      }`}>
                        <span className="mr-2">
                          {career.trend === 'rising' ? '↗️' : career.trend === 'stable' ? '→' : '↘️'}
                        </span>
                        {career.trend === 'rising' ? t('dashboard.recommendedCareers.trends.rising') : career.trend === 'stable' ? t('dashboard.recommendedCareers.trends.stable') : t('dashboard.recommendedCareers.trends.declining')}
                      </span>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    {/* Expected Entry Roles */}
                    {career.expected_entry_roles && career.expected_entry_roles.length > 0 && (
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                        <div className="flex items-center mb-3">
                          <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.entryRoles')}</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {career.expected_entry_roles.slice(0, 3).map((role, i) => (
                            <span key={i} className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full font-medium border border-blue-200">
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Salary Range */}
                    {career.salary_range_INR && (
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                        <div className="flex items-center mb-2">
                          <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                          </svg>
                          <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.salaryRange')}</div>
                        </div>
                        <div className="text-2xl font-bold text-green-700">
                          ₹{career.salary_range_INR.low?.toLocaleString()} - ₹{career.salary_range_INR.high?.toLocaleString()}
                        </div>
                      </div>
                    )}

                    {/* Demand Score */}
                    {career.demand_score && (
                      <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border border-orange-100">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <svg className="w-5 h-5 text-orange-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                            <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.jobDemand')}</div>
                          </div>
                          <div className="text-lg font-bold text-orange-700">{career.demand_score}/100</div>
                        </div>
                        <div className="w-full bg-orange-200 rounded-full h-3">
                          <div 
                            className="bg-gradient-to-r from-orange-500 to-amber-500 h-3 rounded-full transition-all duration-500" 
                            style={{ width: `${career.demand_score}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Work-Life Balance */}
                    {career.work_life_balance && (
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.workLifeBalance')}</div>
                          </div>
                          <div className="text-lg font-bold text-blue-700">{career.work_life_balance}/100</div>
                        </div>
                        <div className="w-full bg-blue-200 rounded-full h-3">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-500" 
                            style={{ width: `${career.work_life_balance}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Remote Work */}
                    {career.remote_ratio && (
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-100">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <svg className="w-5 h-5 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.remoteWork')}</div>
                          </div>
                          <div className="text-lg font-bold text-purple-700">{career.remote_ratio}%</div>
                        </div>
                        <div className="w-full bg-purple-200 rounded-full h-3">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500" 
                            style={{ width: `${career.remote_ratio}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Stress Level */}
                    {career.stress_level && (
                      <div className="bg-gradient-to-r from-red-50 to-pink-50 p-4 rounded-xl border border-red-100">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                            <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.stressLevel')}</div>
                          </div>
                          <div className="text-lg font-bold text-red-700">{career.stress_level}/100</div>
                        </div>
                        <div className="w-full bg-red-200 rounded-full h-3">
                          <div 
                            className="bg-gradient-to-r from-red-500 to-pink-500 h-3 rounded-full transition-all duration-500" 
                            style={{ width: `${career.stress_level}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Pros and Cons */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {career.pros && career.pros.length > 0 && (
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                          <div className="flex items-center mb-3">
                            <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.pros')}</div>
                          </div>
                          <ul className="text-sm space-y-2">
                          {career.pros.slice(0, 3).map((pro, i) => (
                            <li key={i} className="flex items-start">
                                <span className="text-green-500 mr-2 mt-0.5">✓</span>
                                <span className="text-gray-700">{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                      {career.cons && career.cons.length > 0 && (
                        <div className="bg-gradient-to-r from-red-50 to-pink-50 p-4 rounded-xl border border-red-100">
                          <div className="flex items-center mb-3">
                            <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm font-semibold text-gray-700">{t('dashboard.recommendedCareers.cons')}</div>
                          </div>
                          <ul className="text-sm space-y-2">
                            {career.cons.slice(0, 2).map((con, i) => (
                              <li key={i} className="flex items-start">
                                <span className="text-red-500 mr-2 mt-0.5">✗</span>
                                <span className="text-gray-700">{con}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 pt-6 border-t border-gray-200/50">
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleCourseSearch(career.career_name)}
                            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            {t('dashboard.recommendedCareers.findCourses')}
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleScholarshipSearch(career.career_name)}
                            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-sm px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            </svg>
                            {t('dashboard.recommendedCareers.scholarships')}
                          </motion.button>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fetchCareerScrapedData(career.career_name)}
                          disabled={isScraping}
                          className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl"
                        >
                          <motion.div
                            animate={{ rotate: isScraping ? 360 : 0 }}
                            transition={{ duration: 1, repeat: isScraping ? Infinity : 0 }}
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                          </motion.div>
                          {isScraping ? t('dashboard.recommendedCareers.fetchingData') : t('dashboard.recommendedCareers.fetchRealData')}
                        </motion.button>
                        {scrapedData[career.career_name] && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-green-50 border border-green-200 rounded-xl p-3 text-center"
                          >
                            <div className="flex items-center justify-center text-green-700 font-semibold text-sm">
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {t('dashboard.recommendedCareers.realDataAvailable', { 
                                scholarships: scrapedData[career.career_name].scholarships?.length || 0, 
                                courses: scrapedData[career.career_name].courses?.length || 0 
                              })}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Skill Gap Analysis */}
        {displayData.recommended_careers && displayData.recommended_careers[0]?.skill_gap && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-100"
          >
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center mr-4">
                <span className="text-white text-xl">🎯</span>
          </div>
              <h2 className="text-2xl font-bold text-textPrimary">Skill Gap Analysis</h2>
            </div>
            <div className="space-y-4">
              {displayData.recommended_careers[0].skill_gap.map((skill, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-textPrimary">{skill.skill}</h3>
                    <span className="text-sm font-medium text-textSecondary">
                      Gap: {skill.gap_level}/100
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
                    <div 
                      className="bg-red-500 h-3 rounded-full" 
                      style={{ width: `${skill.gap_level}%` }}
                    ></div>
                  </div>
                  <p className="text-textSecondary text-sm">{skill.how_to_close}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Career Path Guide */}
        {displayData.recommended_careers && displayData.recommended_careers[0] && (
          <CareerPathGuide 
            careerName={displayData.recommended_careers[0].career_name}
            careerData={displayData.recommended_careers[0]}
          />
        )}

        {/* Interactive Career Map */}
        {displayData.recommended_careers && displayData.recommended_careers.length > 0 && (
          <CareerMap 
            careers={displayData.recommended_careers}
          />
        )}

        {/* Skill Progression Tracker */}
        {displayData.recommended_careers && displayData.recommended_careers[0] && (
          <SkillProgressionTracker 
            careerName={displayData.recommended_careers[0].career_name}
            userSkills={[]} // This would come from user data
          />
        )}

        {/* Enhanced Learning Resources Section with Scraped Data */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center mr-4">
                <span className="text-white text-xl">📚</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-textPrimary">Learning Resources</h2>
                <p className="text-sm text-textSecondary">Personalized courses, scholarships, and educational opportunities</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={fetchAllScrapedData}
                disabled={isScraping}
                className={`px-4 py-2 ${getBackgroundColor('primary')} text-white rounded-lg hover:${getBackgroundColor('primary', 'dark')} disabled:opacity-50 transition-colors flex items-center`}
              >
                {isScraping ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Scraping...
                  </>
                ) : (
                  <>
                    <span className="mr-2">🔍</span>
                    Fetch Real Data
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Resource Summary */}
          {Object.keys(scrapedData).length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 mb-6 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-textPrimary mb-1">Resource Summary</h3>
                  <p className="text-sm text-textSecondary">Real-time data fetched for your recommended careers</p>
                </div>
                <div className="flex space-x-4 text-center">
                  <div>
                    <div className={`text-2xl font-bold ${getTextColor('success')}`}>
                      {Object.values(scrapedData).reduce((sum, data) => sum + (data.scholarships?.length || 0), 0)}
                    </div>
                    <div className="text-xs text-textSecondary">Scholarships</div>
                  </div>
                  <div>
                    <div className={`text-2xl font-bold ${getTextColor('primary')}`}>
                      {Object.values(scrapedData).reduce((sum, data) => sum + (data.courses?.length || 0), 0)}
                    </div>
                    <div className="text-xs text-textSecondary">Courses</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">
                      {Object.values(scrapedData).reduce((sum, data) => sum + (data.educationalResources?.length || 0), 0)}
                    </div>
                    <div className="text-xs text-textSecondary">Resources</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Original Resources */}
          {displayData.recommended_careers && displayData.recommended_careers[0]?.resources && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-textPrimary mb-4">Recommended Resources</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayData.recommended_careers[0].resources.map((resource, index) => (
                  <div 
                    key={index} 
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-300 cursor-pointer hover:border-primary/30 bg-white"
                    onClick={() => handleResourceClick(resource)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        resource.type === 'course' ? 'bg-blue-100 text-blue-800' :
                        resource.type === 'scholarship' ? 'bg-green-100 text-green-800' :
                        resource.type === 'job_board' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {resource.type === 'course' ? '📚 Course' :
                         resource.type === 'scholarship' ? '🎓 Scholarship' :
                         resource.type === 'job_board' ? '💼 Job Board' :
                         '📄 Article'}
                      </span>
                      <span className="text-xs text-textSecondary">{resource.credibility_hint}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-textPrimary mb-2 hover:text-primary transition-colors">
                      {resource.title}
                    </h3>
                    <div className="space-y-2">
                      <div className="text-sm text-textSecondary">
                        <strong>Search Keywords:</strong> {resource.url_search_keywords?.join(', ')}
                      </div>
                      <div className="text-sm text-textSecondary">
                        <strong>Suggested Domains:</strong> {resource.suggested_domains?.join(', ')}
                      </div>
                      <div className="text-xs text-primary font-medium">
                        Click to search for this resource →
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scraped Scholarships */}
          {Object.keys(scrapedData).length > 0 && (
            <div className="space-y-6">
              {Object.entries(scrapedData).map(([careerName, data]) => (
                <div key={careerName} className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-textPrimary mb-4">
                    Real-time Data for {careerName}
                  </h3>
                  
                  {/* Enhanced Scholarships with Detailed Information */}
                  {data.scholarships && data.scholarships.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-textPrimary mb-3 flex items-center">
                        🎓 Scholarships ({data.scholarships.length})
                      </h4>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {data.scholarships.slice(0, 6).map((scholarship, index) => (
                          <div 
                            key={index}
                            className="border border-green-200 rounded-xl p-5 hover:shadow-xl transition-all duration-300 cursor-pointer hover:border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100"
                            onClick={() => window.open(scholarship.url, '_blank')}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                🎓 Scholarship
                              </span>
                              <span className="text-xs text-textSecondary font-medium">{scholarship.source}</span>
                            </div>
                            
                            <h5 className={`text-sm font-bold text-textPrimary mb-3 hover:${getTextColor('success')} transition-colors line-clamp-2`}>
                              {scholarship.title}
                            </h5>
                            
                            {/* Scholarship Details */}
                            <div className="space-y-2 mb-3">
                              <div className="flex items-center text-xs text-textSecondary">
                                <span className="mr-1">🏛️</span>
                                <span className="font-medium">{scholarship.source}</span>
                              </div>
                              
                              <div className="flex items-center text-xs text-textSecondary">
                                <span className="mr-1">📅</span>
                                <span>2024-2025 Academic Year</span>
                              </div>
                              
                              <div className="flex items-center text-xs text-textSecondary">
                                <span className="mr-1">🎯</span>
                                <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">
                                  {careerName} Students
                                </span>
                              </div>
                            </div>
                            
                            <div className="text-xs text-primary font-medium flex items-center">
                              <span className="mr-1">🔗</span>
                              Click to view scholarship →
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Enhanced Courses with Detailed Information */}
                  {data.courses && data.courses.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-textPrimary mb-3 flex items-center">
                        📚 Courses ({data.courses.length})
                      </h4>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {data.courses.slice(0, 9).map((course, index) => (
                          <div 
                            key={index}
                            className="border border-blue-200 rounded-xl p-5 hover:shadow-xl transition-all duration-300 cursor-pointer hover:border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100"
                            onClick={() => window.open(course.url, '_blank')}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                📚 {course.type || 'Course'}
                              </span>
                              <span className="text-xs text-textSecondary font-medium">{course.source}</span>
                            </div>
                            
                            <h5 className={`text-sm font-bold text-textPrimary mb-3 hover:${getTextColor('primary')} transition-colors line-clamp-2`}>
                              {course.title}
                            </h5>
                            
                            {/* Course Details */}
                            <div className="space-y-2 mb-3">
                              {course.duration && (
                                <div className="flex items-center text-xs text-textSecondary">
                                  <span className="mr-1">⏱️</span>
                                  <span>{course.duration}</span>
                                </div>
                              )}
                              
                              {course.level && (
                                <div className="flex items-center text-xs text-textSecondary">
                                  <span className="mr-1">📊</span>
                                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                                    course.level.toLowerCase().includes('beginner') ? 'bg-green-100 text-green-700' :
                                    course.level.toLowerCase().includes('intermediate') ? 'bg-yellow-100 text-yellow-700' :
                                    course.level.toLowerCase().includes('advanced') ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                  }`}>
                                    {course.level}
                                  </span>
                                </div>
                              )}
                              
                              {course.rating && (
                                <div className="flex items-center text-xs text-textSecondary">
                                  <span className="mr-1">⭐</span>
                                  <span className="font-medium text-yellow-600">{course.rating}</span>
                                </div>
                              )}
                              
                              {course.price && (
                                <div className="flex items-center text-xs text-textSecondary">
                                  <span className="mr-1">💰</span>
                                  <span className={`font-bold ${
                                    course.price.toLowerCase().includes('free') ? getTextColor('success') : getTextColor('primary')
                                  }`}>
                                    {course.price}
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            <div className="text-xs text-primary font-medium flex items-center">
                              <span className="mr-1">🔗</span>
                              Click to view course →
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Educational Resources */}
                  {data.educationalResources && data.educationalResources.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-textPrimary mb-3 flex items-center">
                        🏫 Educational Platforms ({data.educationalResources.length})
                      </h4>
                      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {data.educationalResources.slice(0, 6).map((resource, index) => (
                          <div 
                            key={index}
                            className="border border-purple-200 rounded-lg p-4 hover:shadow-lg transition-all duration-300 cursor-pointer hover:border-purple-400 bg-purple-50"
                            onClick={() => window.open(resource.url, '_blank')}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                🏫 {resource.source}
                              </span>
                              <span className="text-xs text-textSecondary">{resource.type}</span>
                            </div>
                            <h5 className="text-sm font-semibold text-textPrimary mb-2 hover:text-purple-600 transition-colors">
                              {resource.title}
                            </h5>
                            <div className="text-xs text-primary font-medium">
                              Click to view resource →
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Loading State */}
          {isScraping && (
            <div className="text-center py-8">
              <div className="inline-flex items-center space-x-2 text-primary">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                <span>Fetching real-time data from the web...</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Modern Market Analysis Section */}
        {marketData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-8"
          >
            {/* Market Overview Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-xl p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Market Analysis</h2>
                  <p className="text-blue-100 text-lg">Real-time career market insights and trends</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">₹{Math.max(...marketData.salaryTrends.map(s => s.current)).toLocaleString()}</div>
                  <div className="text-blue-100">Highest Salary</div>
                </div>
              </div>
            </div>

            {/* Interactive Charts Grid */}
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Salary Trends Chart */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-white rounded-xl shadow-xl p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-textPrimary">Salary Trends</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedCareer(null)}
                      className={`px-3 py-1 rounded-full text-sm ${
                        !selectedCareer ? `${getBackgroundColor('primary')} text-white` : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      All Careers
                    </button>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={350}>
                  <ComposedChart data={marketData.salaryTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="career" angle={-45} textAnchor="end" height={80} />
                    <YAxis tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`} />
                    <Tooltip 
                      formatter={(value, name) => [
                        `₹${value?.toLocaleString()}`, 
                        name === 'current' ? 'Current' : 'Projected'
                      ]}
                      labelStyle={{ color: '#374151' }}
                    />
                    <Bar dataKey="current" fill="#3B82F6" name="Current Salary" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="projected" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Market Demand Analysis */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="bg-white rounded-xl shadow-xl p-6 border border-gray-100"
              >
                <h3 className="text-xl font-bold text-textPrimary mb-6">Market Demand Analysis</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <ScatterChart data={marketData.demandAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="demand" name="Demand Score" domain={[0, 100]} />
                    <YAxis dataKey="remote" name="Remote Ratio" domain={[0, 100]} />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      formatter={(value, name) => [
                        `${value}%`, 
                        name === 'demand' ? 'Demand' : 'Remote Work'
                      ]}
                      labelFormatter={(label, payload) => 
                        payload && payload[0] ? payload[0].payload.career : ''
                      }
                    />
                    <Scatter 
                      dataKey="demand" 
                      fill="#8B5CF6" 
                      r={8}
                      onClick={(data) => setSelectedCareer(data.career)}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Skill Gap Distribution */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="bg-white rounded-xl shadow-xl p-6 border border-gray-100"
              >
                <h3 className="text-xl font-bold text-textPrimary mb-6">Skill Gap Analysis</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={marketData.skillDistribution} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="skill" type="category" width={100} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Gap Level']} />
                    <Bar dataKey="averageGap" fill="#F59E0B" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Market Trends Over Time */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="bg-white rounded-xl shadow-xl p-6 border border-gray-100"
              >
                <h3 className="text-xl font-bold text-textPrimary mb-6">Market Trends (6 Months)</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={marketData.marketTrends}>
                    <defs>
                      <linearGradient id="techGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="healthcareGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="financeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip formatter={(value, name) => [`${value}%`, name.charAt(0).toUpperCase() + name.slice(1)]} />
                    <Area type="monotone" dataKey="tech" stackId="1" stroke="#3B82F6" fill="url(#techGradient)" name="tech" />
                    <Area type="monotone" dataKey="healthcare" stackId="1" stroke="#10B981" fill="url(#healthcareGradient)" name="healthcare" />
                    <Area type="monotone" dataKey="finance" stackId="1" stroke="#8B5CF6" fill="url(#financeGradient)" name="finance" />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Career Explorer Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="bg-white rounded-xl shadow-xl p-8 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-textPrimary">Career Explorer</h3>
                <div className="text-sm text-textSecondary">
                  Click on any career to explore detailed insights
                </div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayData.recommended_careers.map((career, index) => (
                  <motion.div
                    key={career.career_name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.2 + index * 0.1 }}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${
                      selectedCareer === career.career_name
                        ? 'border-blue-500 bg-blue-50 shadow-lg'
                        : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                    }`}
                    onClick={() => setSelectedCareer(career.career_name)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-textPrimary">{career.career_name}</h4>
                      <span className={`text-sm font-bold ${getTextColor('primary')}`}>{career.match_percent}%</span>
                    </div>
                    <div className="space-y-1 text-sm text-textSecondary">
                      <div>Demand: {career.demand_score}/100</div>
                      <div>Remote: {career.remote_ratio}%</div>
                      <div>Salary: ₹{(career.salary_range_INR?.low || 0).toLocaleString()} - ₹{(career.salary_range_INR?.high || 0).toLocaleString()}</div>
                  </div>
                </motion.div>
              ))}
              </div>

              {/* Selected Career Details */}
              {selectedCareer && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200"
                >
                  <h4 className="text-xl font-bold text-textPrimary mb-4">
                    {selectedCareer} - Detailed Analysis
                  </h4>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="bg-white p-4 rounded-lg">
                      <h5 className="font-semibold text-textPrimary mb-2">Work-Life Balance</h5>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`${getBackgroundColor('success')} h-2 rounded-full`} 
                            style={{ width: `${displayData.recommended_careers.find(c => c.career_name === selectedCareer)?.work_life_balance || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{displayData.recommended_careers.find(c => c.career_name === selectedCareer)?.work_life_balance || 0}%</span>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg">
                      <h5 className="font-semibold text-textPrimary mb-2">Stress Level</h5>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`${getBackgroundColor('error')} h-2 rounded-full`} 
                            style={{ width: `${displayData.recommended_careers.find(c => c.career_name === selectedCareer)?.stress_level || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{displayData.recommended_careers.find(c => c.career_name === selectedCareer)?.stress_level || 0}%</span>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg">
                      <h5 className="font-semibold text-textPrimary mb-2">Remote Work</h5>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`${getBackgroundColor('primary')} h-2 rounded-full`} 
                            style={{ width: `${displayData.recommended_careers.find(c => c.career_name === selectedCareer)?.remote_ratio || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{displayData.recommended_careers.find(c => c.career_name === selectedCareer)?.remote_ratio || 0}%</span>
                      </div>
            </div>
          </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* Timeline */}
        {displayData.timeline_to_entry_months && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-100"
          >
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mr-4">
                <span className="text-white text-xl">⏰</span>
              </div>
              <h2 className="text-2xl font-bold text-textPrimary">Timeline to Entry</h2>
            </div>
            <div className="text-center bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8">
              <div className="text-6xl font-bold text-primary mb-4">
                {displayData.timeline_to_entry_months}
              </div>
              <div className="text-2xl font-semibold text-textPrimary mb-2">Months</div>
              <p className="text-textSecondary text-lg">
                Estimated time to enter your recommended career field
              </p>
            </div>
          </motion.div>
        )}

        {/* History Comparison */}
        {displayData.history_comparison && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-100"
          >
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mr-4">
                <span className="text-white text-xl">📈</span>
              </div>
              <h2 className="text-2xl font-bold text-textPrimary">Progress Comparison</h2>
            </div>
            {displayData.history_comparison.previous_dashboard_id ? (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-blue-800 mb-2">Changes Since Last Survey</h3>
                  <p className="text-blue-700">{displayData.history_comparison.delta_summary}</p>
                </div>
                {displayData.history_comparison.improvements_suggested && (
                  <div>
                    <h3 className="text-lg font-semibold text-textPrimary mb-3">Suggested Improvements</h3>
                    <ul className="space-y-2">
                      {displayData.history_comparison.improvements_suggested.map((improvement, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-2">→</span>
                          <span className="text-textSecondary">{improvement}</span>
                        </li>
                      ))}
                    </ul>
          </div>
                )}
              </div>
            ) : (
              <div className="text-center text-textSecondary bg-gray-50 rounded-lg p-8">
                <div className="text-4xl mb-4">🎯</div>
                <p className="text-lg">Complete more surveys to see your progress over time!</p>
          </div>
            )}
          </motion.div>
        )}

        {/* Weekly Update Hint */}
        {displayData.weekly_update_hint && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-xl shadow-xl p-8 mb-8 text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full translate-y-12 -translate-x-12"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-4 flex items-center">
                <span className="text-3xl mr-3">🔄</span>
                Stay Updated
              </h2>
              <p className="text-lg opacity-90">{displayData.weekly_update_hint}</p>
          </div>
          </motion.div>
        )}

        {/* Survey Answers Summary */}
        {surveyAnswers && surveyAnswers.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-textPrimary mb-6">Your Survey Responses</h2>
            <div className="space-y-4">
              {surveyAnswers.map((answer, index) => (
                <div key={index} className="border-l-4 border-primary pl-4">
                  <div className="text-sm text-textSecondary mb-1">
                    Question {index + 1}
                  </div>
                  <div className="text-textPrimary">
                    {Array.isArray(answer.answer) ? answer.answer.join(', ') : answer.answer}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DashboardPage;
