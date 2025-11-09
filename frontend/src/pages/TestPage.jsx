import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import { surveyAPI, dashboardAPI, userAPI, healthAPI } from '../services/api';
import { testCompleteSurveyFlow, quickSurveyTest } from '../utils/surveyFlowTest';
import { testCompleteSurveyFlow as testFlow } from '../utils/testSurveyFlow';
import { testSliderFlow } from '../utils/testSliderFlow';
import SurveyDebug from '../components/survey/SurveyDebug';

const TestPage = () => {
  const { t } = useTranslation();
  const { getAccessibilityClasses, getBackgroundColor, getTextColor } = useAccessibilityColors();
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (message, type = 'info') => {
    setTestResults(prev => [...prev, { 
      id: Date.now(), 
      message, 
      type, 
      timestamp: new Date().toLocaleTimeString() 
    }]);
  };

  const runAPITests = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    console.group('🧪 COMPREHENSIVE API TESTING');
    addResult('Starting comprehensive API testing...', 'info');
    
    const testUserId = `test_user_${Date.now()}`;
    let surveyId = null;
    
    try {
      // Test 1: Health Check
      addResult('🏥 Testing Health Check API...', 'info');
      const healthResult = await healthAPI.check();
      addResult(`✅ Health Check: ${healthResult.status}`, 'success');
      
      // Test 2: Start Survey
      addResult('📋 Testing Survey Start API...', 'info');
      const surveyResult = await surveyAPI.start(testUserId, 'beginner', 'en');
      surveyId = surveyResult.survey_id;
      addResult(`✅ Survey Started: ${surveyId}`, 'success');
      
      // Test 3: Submit Answer
      addResult('📝 Testing Answer Submission API...', 'info');
      const answerResult = await surveyAPI.answer(
        testUserId, 
        surveyId, 
        'bq1', 
        'Technology', 
        'choice'
      );
      addResult(`✅ Answer Submitted: ${answerResult.status}`, 'success');
      
      // Test 4: Get Dynamic Questions
      addResult('🔄 Testing Dynamic Questions API...', 'info');
      const dynamicResult = await surveyAPI.getDynamicQuestions(
        testUserId,
        surveyId,
        [{ question_id: 'bq1', answer: 'Technology' }],
        10
      );
      addResult(`✅ Dynamic Questions: ${dynamicResult.questions?.length || 0} questions`, 'success');
      
      // Test 5: Complete Survey
      addResult('🏁 Testing Survey Completion API...', 'info');
      const completeResult = await surveyAPI.complete(testUserId, surveyId);
      addResult(`✅ Survey Completed: ${completeResult.status}`, 'success');
      
      // Test 6: Get Dashboard
      addResult('📊 Testing Dashboard API...', 'info');
      const dashboardResult = await dashboardAPI.get(testUserId);
      addResult(`✅ Dashboard Retrieved: ${dashboardResult ? 'Success' : 'Failed'}`, 'success');
      
      // Test 7: Get User History
      addResult('📚 Testing User History API...', 'info');
      const historyResult = await userAPI.getHistory(testUserId, 10, 0);
      addResult(`✅ User History: ${historyResult?.history?.length || 0} items`, 'success');
      
      addResult('🎉 All API tests completed successfully!', 'success');
      console.log('✅ ALL API TESTS COMPLETED SUCCESSFULLY');
      
    } catch (error) {
      addResult(`❌ Test Failed: ${error.message}`, 'error');
      console.error('❌ API TEST FAILED:', error);
    }
    
    console.groupEnd();
    setIsRunning(false);
  };

  const runCompleteSurveyFlowTest = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    addResult('🚀 Starting Complete Survey Flow Test...', 'info');
    addResult('This test will simulate the entire survey process from start to dashboard', 'info');
    
    try {
      const result = await testCompleteSurveyFlow();
      
      if (result.success) {
        addResult(`✅ Complete Survey Flow Test PASSED!`, 'success');
        addResult(`📊 Survey ID: ${result.surveyId}`, 'info');
        addResult(`📝 Total Answers: ${result.answers}`, 'info');
        addResult(`🎯 Dashboard Generated: ${result.dashboard ? 'Yes' : 'No'}`, 'info');
        
        if (result.dashboard) {
          addResult(`📈 Recommended Careers: ${result.dashboard.recommended_careers?.length || 0}`, 'info');
          addResult(`🏆 Best Match: ${result.dashboard.best_match_overall?.career_name || 'N/A'}`, 'info');
        }
      } else {
        addResult(`❌ Complete Survey Flow Test FAILED: ${result.error}`, 'error');
      }
    } catch (error) {
      addResult(`❌ Test Error: ${error.message}`, 'error');
    }
    
    setIsRunning(false);
  };

  const run10QuestionsTest = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    addResult('🔢 Starting 10 Questions Test...', 'info');
    addResult('This test verifies that the API returns 10 questions total (3 initial + 7 dynamic)', 'info');
    
    try {
      const result = await testFlow();
      
      if (result.success) {
        addResult(`✅ 10 Questions Test PASSED!`, 'success');
        addResult(`📊 Total Questions: ${result.totalQuestions}`, 'info');
        addResult(`📝 Total Answers: ${result.totalAnswers}`, 'info');
        addResult(`🎯 Dashboard Generated: ${result.hasDashboard ? 'Yes' : 'No'}`, 'info');
        addResult(`📋 Survey ID: ${result.surveyId}`, 'info');
      } else {
        addResult(`❌ 10 Questions Test FAILED: ${result.error}`, 'error');
      }
    } catch (error) {
      addResult(`❌ Test Error: ${error.message}`, 'error');
    }
    
    setIsRunning(false);
  };

  const runSliderFlowTest = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    addResult('🎚️ Starting Slider Flow Test...', 'info');
    addResult('This test specifically tests the slider question flow and dynamic questions', 'info');
    
    try {
      const result = await testSliderFlow();
      
      if (result.success) {
        addResult(`✅ Slider Flow Test PASSED!`, 'success');
        addResult(`📊 Total Questions: ${result.totalQuestions}`, 'info');
        addResult(`🔄 Dynamic Questions: ${result.dynamicQuestions}`, 'info');
        addResult(`📝 Total Answers: ${result.totalAnswers}`, 'info');
        addResult(`🎯 Dashboard Generated: ${result.hasDashboard ? 'Yes' : 'No'}`, 'info');
        addResult(`📋 Survey ID: ${result.surveyId}`, 'info');
      } else {
        addResult(`❌ Slider Flow Test FAILED: ${result.error}`, 'error');
      }
    } catch (error) {
      addResult(`❌ Test Error: ${error.message}`, 'error');
    }
    
    setIsRunning(false);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-gray-50 py-8"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {t('test.title')}
          </h1>
          <p className={`text-xl ${getTextColor('secondary')}`}>
            {t('test.subtitle')}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex justify-center space-x-4 mb-6">
            <button
              onClick={runAPITests}
              disabled={isRunning}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                isRunning
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : `${getBackgroundColor('primary')} hover:${getBackgroundColor('primary', 'dark')} text-white transform hover:scale-105`
              }`}
            >
              {isRunning ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Running Tests...
                </div>
              ) : (
                t('test.runApiTests')
              )}
            </button>
            
            <button
              onClick={runCompleteSurveyFlowTest}
              disabled={isRunning}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                isRunning
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : `${getBackgroundColor('success')} hover:${getBackgroundColor('success', 'dark')} text-white transform hover:scale-105`
              }`}
            >
              {isRunning ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Testing Flow...
                </div>
              ) : (
                t('test.testCompleteFlow')
              )}
            </button>
            
            <button
              onClick={run10QuestionsTest}
              disabled={isRunning}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                isRunning
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : `${getBackgroundColor('secondary')} hover:${getBackgroundColor('secondary', 'dark')} text-white transform hover:scale-105`
              }`}
            >
              {isRunning ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Testing 10Q...
                </div>
              ) : (
                t('test.test10Questions')
              )}
            </button>
            
            <button
              onClick={runSliderFlowTest}
              disabled={isRunning}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                isRunning
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : `${getBackgroundColor('warning')} hover:${getBackgroundColor('warning', 'dark')} text-white transform hover:scale-105`
              }`}
            >
              {isRunning ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Testing Slider...
                </div>
              ) : (
                t('test.testSliderFlow')
              )}
            </button>
            
            <button
              onClick={clearResults}
              disabled={isRunning}
              className={`px-6 py-3 ${getBackgroundColor('error')} hover:${getBackgroundColor('error', 'dark')} text-white rounded-lg font-semibold transition-all duration-200`}
            >
              {t('test.clearResults')}
            </button>
          </div>

          <div className="bg-gray-100 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {t('test.instructions.title')}:
            </h3>
            <ol className="list-decimal list-inside space-y-1 text-gray-700">
              <li>{t('test.instructions.step1')}</li>
              <li>{t('test.instructions.step2')}</li>
              <li>{t('test.instructions.step3')}</li>
              <li>{t('test.instructions.step4')}</li>
              <li>{t('test.instructions.step5')}</li>
            </ol>
          </div>

          <div className="bg-gray-900 rounded-lg p-4 text-green-400 font-mono text-sm">
            <div className="mb-2">
              <strong>Console Logging Features:</strong>
            </div>
            <ul className="space-y-1 text-xs">
              <li>• 🚀 API REQUEST logs with unique IDs and timestamps</li>
              <li>• ✅ API RESPONSE logs with status and duration</li>
              <li>• ❌ API ERROR logs with detailed error information</li>
              <li>• 📋 Grouped logs for each API function</li>
              <li>• ⏱️ Request timing and performance metrics</li>
            </ul>
          </div>
        </div>

        {testResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              {t('test.testResults')}
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {testResults.map((result) => (
                <div
                  key={result.id}
                  className={`p-3 rounded-lg border-l-4 ${
                    result.type === 'success'
                      ? `${getBackgroundColor('success', 'light')} border-${getBackgroundColor('success').replace('bg-', '')} ${getTextColor('success', 'dark')}`
                      : result.type === 'error'
                      ? `${getBackgroundColor('error', 'light')} border-${getBackgroundColor('error').replace('bg-', '')} ${getTextColor('error', 'dark')}`
                      : `${getBackgroundColor('primary', 'light')} border-${getBackgroundColor('primary').replace('bg-', '')} ${getTextColor('primary', 'dark')}`
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{result.message}</span>
                    <span className="text-xs opacity-75">{result.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Survey Debug Component */}
        <div className="mt-8">
          <SurveyDebug />
        </div>
      </div>
    </motion.div>
  );
};

export default TestPage;
