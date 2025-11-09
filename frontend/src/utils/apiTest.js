// API Test Utility - Test all API endpoints with comprehensive logging
import { surveyAPI, dashboardAPI, userAPI, healthAPI } from '../services/api';

export const testAllAPIs = async () => {
  console.group('🧪 API TESTING SUITE - COMPREHENSIVE LOGGING TEST');
  console.log('Starting comprehensive API testing with enhanced logging...');
  
  const testUserId = `test_user_${Date.now()}`;
  const testSurveyId = `test_survey_${Date.now()}`;
  
  try {
    // Test 1: Health Check
    console.log('\n🏥 TEST 1: Health Check');
    const healthResult = await healthAPI.check();
    console.log('Health check result:', healthResult);
    
    // Test 2: Start Survey
    console.log('\n📋 TEST 2: Start Survey');
    const surveyResult = await surveyAPI.start(testUserId, 'beginner', 'en');
    console.log('Survey start result:', surveyResult);
    
    // Test 3: Submit Answer
    console.log('\n📝 TEST 3: Submit Answer');
    const answerResult = await surveyAPI.answer(
      testUserId, 
      surveyResult.survey_id, 
      'bq1', 
      'Technology', 
      'choice'
    );
    console.log('Answer submit result:', answerResult);
    
    // Test 4: Get Dynamic Questions
    console.log('\n🔄 TEST 4: Get Dynamic Questions');
    const dynamicResult = await surveyAPI.getDynamicQuestions(
      testUserId,
      surveyResult.survey_id,
      [{ question_id: 'bq1', answer: 'Technology' }],
      10
    );
    console.log('Dynamic questions result:', dynamicResult);
    
    // Test 5: Complete Survey
    console.log('\n🏁 TEST 5: Complete Survey');
    const completeResult = await surveyAPI.complete(testUserId, surveyResult.survey_id);
    console.log('Survey complete result:', completeResult);
    
    // Test 6: Get Dashboard
    console.log('\n📊 TEST 6: Get Dashboard');
    const dashboardResult = await dashboardAPI.get(testUserId);
    console.log('Dashboard result:', dashboardResult);
    
    // Test 7: Get User History
    console.log('\n📚 TEST 7: Get User History');
    const historyResult = await userAPI.getHistory(testUserId, 10, 0);
    console.log('User history result:', historyResult);
    
    // Test 8: Get User Dashboards
    console.log('\n📋 TEST 8: Get User Dashboards');
    const dashboardsResult = await userAPI.getDashboards(testUserId, 10, 0);
    console.log('User dashboards result:', dashboardsResult);
    
    console.log('\n✅ ALL API TESTS COMPLETED SUCCESSFULLY');
    console.log('Check the console for detailed request/response logging');
    
  } catch (error) {
    console.error('\n❌ API TEST FAILED:', error);
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      stack: error.stack
    });
  }
  
  console.groupEnd();
};

// Export individual test functions
export const testHealthAPI = () => healthAPI.check();
export const testSurveyAPI = (userId) => surveyAPI.start(userId, 'beginner', 'en');
export const testDashboardAPI = (userId) => dashboardAPI.get(userId);
export const testUserAPI = (userId) => userAPI.getHistory(userId, 10, 0);

// Quick test function for development
export const quickAPITest = async () => {
  console.log('🚀 Running quick API test...');
  try {
    await testHealthAPI();
    console.log('✅ Quick test passed - API is accessible');
  } catch (error) {
    console.error('❌ Quick test failed - API not accessible:', error);
  }
};

