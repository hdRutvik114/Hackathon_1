import { useState } from 'react';
import { useAccessibilityColors } from '../../hooks/useAccessibilityColors';
import { surveyAPI } from '../../services/api';

const SurveyDebug = () => {
  const { getAccessibilityClasses, getBackgroundColor, getTextColor } = useAccessibilityColors();
  const [debugInfo, setDebugInfo] = useState({});
  const [isRunning, setIsRunning] = useState(false);

  const runDebugTest = async () => {
    setIsRunning(true);
    setDebugInfo({});
    
    console.group('🐛 SURVEY DEBUG TEST');
    
    try {
      const testUserId = `debug_${Date.now()}`;
      let surveyId = null;
      let answers = [];
      
      // Step 1: Start Survey
      console.log('📋 Step 1: Start Survey');
      const surveyResult = await surveyAPI.start(testUserId, 'beginner', 'en');
      surveyId = surveyResult.survey_id;
      console.log('✅ Survey started:', surveyResult);
      
      setDebugInfo(prev => ({ ...prev, step1: 'Survey Started', surveyId, initialQuestions: surveyResult.questions.length }));
      
      // Step 2: Answer bq1
      console.log('📝 Step 2: Answer bq1');
      const answer1 = await surveyAPI.answer(testUserId, surveyId, 'bq1', ['Science'], 'choice');
      answers.push({ question_id: 'bq1', answer: ['Science'] });
      console.log('✅ Answered bq1:', answer1);
      
      setDebugInfo(prev => ({ ...prev, step2: 'Answered bq1', answers: answers.length }));
      
      // Step 3: Answer bq2
      console.log('📝 Step 3: Answer bq2');
      const answer2 = await surveyAPI.answer(testUserId, surveyId, 'bq2', ['Creativity'], 'choice');
      answers.push({ question_id: 'bq2', answer: ['Creativity'] });
      console.log('✅ Answered bq2:', answer2);
      
      setDebugInfo(prev => ({ ...prev, step3: 'Answered bq2', answers: answers.length }));
      
      // Step 4: Answer bq3
      console.log('📝 Step 4: Answer bq3');
      const answer3 = await surveyAPI.answer(testUserId, surveyId, 'bq3', 'Computers', 'choice');
      answers.push({ question_id: 'bq3', answer: 'Computers' });
      console.log('✅ Answered bq3:', answer3);
      
      setDebugInfo(prev => ({ ...prev, step4: 'Answered bq3', answers: answers.length }));
      
      // Step 5: Get Dynamic Questions
      console.log('🔄 Step 5: Get Dynamic Questions');
      const dynamicResult = await surveyAPI.getDynamicQuestions(
        testUserId,
        surveyId,
        answers,
        10
      );
      console.log('✅ Dynamic questions received:', dynamicResult);
      
      setDebugInfo(prev => ({ 
        ...prev, 
        step5: 'Dynamic Questions Received', 
        dynamicQuestions: dynamicResult.questions?.length || 0,
        dynamicQuestionsData: dynamicResult.questions,
        totalQuestionsExpected: 3 + (dynamicResult.questions?.length || 0)
      }));
      
      // Step 6: Answer Dynamic Questions
      if (dynamicResult.questions && dynamicResult.questions.length > 0) {
        console.log('📝 Step 6: Answer Dynamic Questions');
        const dynamicAnswer = await surveyAPI.answer(
          testUserId, 
          surveyId, 
          dynamicResult.questions[0].id, 
          'Test Answer', 
          dynamicResult.questions[0].ui_type || 'text'
        );
        answers.push({ 
          question_id: dynamicResult.questions[0].id, 
          answer: 'Test Answer' 
        });
        console.log('✅ Answered dynamic question:', dynamicAnswer);
        
        setDebugInfo(prev => ({ 
          ...prev, 
          step6: 'Answered Dynamic Question', 
          answers: answers.length,
          dynamicAnswer: dynamicAnswer
        }));
      }
      
      // Step 7: Complete Survey
      console.log('🏁 Step 7: Complete Survey');
      const completeResult = await surveyAPI.complete(testUserId, surveyId);
      console.log('✅ Survey completed:', completeResult);
      
      setDebugInfo(prev => ({ 
        ...prev, 
        step7: 'Survey Completed', 
        hasDashboard: !!completeResult.dashboard,
        dashboardKeys: completeResult.dashboard ? Object.keys(completeResult.dashboard) : []
      }));
      
      console.log('🎉 Debug test completed successfully!');
      
    } catch (error) {
      console.error('❌ Debug test failed:', error);
      setDebugInfo(prev => ({ 
        ...prev, 
        error: error.message,
        errorDetails: error.response?.data
      }));
    }
    
    console.groupEnd();
    setIsRunning(false);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Survey Debug Test</h2>
      
      <button
        onClick={runDebugTest}
        disabled={isRunning}
        className={`px-4 py-2 rounded-lg font-semibold ${
          isRunning
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : `${getBackgroundColor('primary')} hover:${getBackgroundColor('primary', 'dark')} text-white`
        }`}
      >
        {isRunning ? 'Running Debug Test...' : 'Run Debug Test'}
      </button>
      
      {Object.keys(debugInfo).length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-2">Debug Results:</h3>
          <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-auto max-h-96">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default SurveyDebug;
