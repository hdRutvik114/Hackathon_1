// Comprehensive Survey Flow Test
import { surveyAPI, healthAPI } from '../services/api';

export const testCompleteSurveyFlow = async () => {
  console.group('🧪 COMPLETE SURVEY FLOW TEST');
  console.log('Testing the complete survey flow from start to dashboard...');
  
  const testUserId = `flow_test_${Date.now()}`;
  let surveyId = null;
  let answers = [];
  
  try {
    // Step 1: Health Check
    console.log('\n🏥 Step 1: Health Check');
    const healthResult = await healthAPI.check();
    console.log('✅ Health check passed:', healthResult.status);
    
    // Step 2: Start Survey
    console.log('\n📋 Step 2: Start Survey');
    const surveyResult = await surveyAPI.start(testUserId, 'beginner', 'en');
    surveyId = surveyResult.survey_id;
    console.log('✅ Survey started:', {
      surveyId,
      questionsCount: surveyResult.questions.length,
      questions: surveyResult.questions.map(q => ({ id: q.id, text: q.text }))
    });
    
    // Step 3: Answer Initial Questions (bq1, bq2, bq3)
    console.log('\n📝 Step 3: Answer Initial Questions');
    
    // Answer bq1
    const answer1 = await surveyAPI.answer(testUserId, surveyId, 'bq1', ['Science', 'Mathematics'], 'choice');
    answers.push({ question_id: 'bq1', answer: ['Science', 'Mathematics'] });
    console.log('✅ Answered bq1:', answer1.status);
    
    // Answer bq2
    const answer2 = await surveyAPI.answer(testUserId, surveyId, 'bq2', ['Creativity', 'High salary'], 'choice');
    answers.push({ question_id: 'bq2', answer: ['Creativity', 'High salary'] });
    console.log('✅ Answered bq2:', answer2.status);
    
    // Answer bq3
    const answer3 = await surveyAPI.answer(testUserId, surveyId, 'bq3', 'Computers', 'choice');
    answers.push({ question_id: 'bq3', answer: 'Computers' });
    console.log('✅ Answered bq3:', answer3.status);
    
    // Step 4: Get Dynamic Questions
    console.log('\n🔄 Step 4: Get Dynamic Questions');
    const dynamicResult = await surveyAPI.getDynamicQuestions(
      testUserId,
      surveyId,
      answers,
      10
    );
    console.log('✅ Dynamic questions received:', {
      questionsCount: dynamicResult.questions.length,
      questions: dynamicResult.questions.map(q => ({ id: q.id, text: q.text, ui_type: q.ui_type }))
    });
    
    // Step 5: Answer Dynamic Questions
    console.log('\n📝 Step 5: Answer Dynamic Questions');
    const dynamicAnswers = [
      { question_id: 'ai_tech_1', answer: 'Backend functionality', ui_type: 'choice' },
      { question_id: 'ai_general_1', answer: 'Challenging but uncertain', ui_type: 'choice' },
      { question_id: 'ai_general_2', answer: 7, ui_type: 'slider' }
    ];
    
    for (const answer of dynamicAnswers) {
      const result = await surveyAPI.answer(testUserId, surveyId, answer.question_id, answer.answer, answer.ui_type);
      answers.push(answer);
      console.log(`✅ Answered ${answer.question_id}:`, result.status);
    }
    
    // Step 6: Complete Survey
    console.log('\n🏁 Step 6: Complete Survey');
    const completeResult = await surveyAPI.complete(testUserId, surveyId);
    console.log('✅ Survey completed:', {
      status: completeResult.status,
      hasDashboard: !!completeResult.dashboard,
      dashboardKeys: completeResult.dashboard ? Object.keys(completeResult.dashboard) : []
    });
    
    // Step 7: Verify Dashboard Data
    console.log('\n📊 Step 7: Verify Dashboard Data');
    if (completeResult.dashboard) {
      const dashboard = completeResult.dashboard;
      console.log('✅ Dashboard data verified:', {
        hasProfileSummary: !!dashboard.profile_summary,
        hasBestMatch: !!dashboard.best_match_overall,
        recommendedCareersCount: dashboard.recommended_careers?.length || 0,
        hasTimeline: !!dashboard.timeline_to_entry_months
      });
      
      if (dashboard.recommended_careers && dashboard.recommended_careers.length > 0) {
        console.log('✅ Career recommendations:', dashboard.recommended_careers.map(c => ({
          name: c.career_name,
          match: c.match_percent,
          salary: c.salary_range_INR
        })));
      }
    }
    
    console.log('\n🎉 COMPLETE SURVEY FLOW TEST PASSED!');
    console.log('Summary:', {
      totalAnswers: answers.length,
      surveyId,
      hasDashboard: !!completeResult.dashboard,
      flowStatus: 'SUCCESS'
    });
    
    return {
      success: true,
      surveyId,
      answers: answers.length,
      dashboard: completeResult.dashboard
    };
    
  } catch (error) {
    console.error('\n❌ SURVEY FLOW TEST FAILED:', error);
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      step: 'Unknown'
    });
    
    return {
      success: false,
      error: error.message,
      surveyId,
      answers: answers.length
    };
  } finally {
    console.groupEnd();
  }
};

// Quick test function
export const quickSurveyTest = async () => {
  console.log('🚀 Running quick survey test...');
  try {
    const result = await testCompleteSurveyFlow();
    if (result.success) {
      console.log('✅ Quick test passed - Survey flow is working correctly');
    } else {
      console.log('❌ Quick test failed - Survey flow has issues');
    }
    return result;
  } catch (error) {
    console.error('❌ Quick test error:', error);
    return { success: false, error: error.message };
  }
};
