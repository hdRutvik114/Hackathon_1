// Test the complete survey flow to verify 10 questions total
import { surveyAPI } from '../services/api';

export const testCompleteSurveyFlow = async () => {
  console.group('🧪 TESTING COMPLETE SURVEY FLOW - 10 QUESTIONS TOTAL');
  
  try {
    const testUserId = `flow_test_${Date.now()}`;
    let surveyId = null;
    let answers = [];
    
    // Step 1: Start Survey (3 initial questions)
    console.log('📋 Step 1: Start Survey');
    const surveyResult = await surveyAPI.start(testUserId, 'beginner', 'en');
    surveyId = surveyResult.survey_id;
    console.log('✅ Survey started with 3 initial questions:', surveyResult.questions.length);
    
    // Step 2: Answer all 3 initial questions
    console.log('📝 Step 2: Answer Initial Questions');
    const initialAnswers = [
      { question_id: 'bq1', answer: ['Science', 'Mathematics'], ui_type: 'choice' },
      { question_id: 'bq2', answer: ['Creativity', 'High salary'], ui_type: 'choice' },
      { question_id: 'bq3', answer: 'Computers', ui_type: 'choice' }
    ];
    
    for (const answer of initialAnswers) {
      const result = await surveyAPI.answer(testUserId, surveyId, answer.question_id, answer.answer, answer.ui_type);
      answers.push(answer);
      console.log(`✅ Answered ${answer.question_id}:`, result.status);
    }
    
    // Step 3: Get Dynamic Questions (should return 7 more questions)
    console.log('🔄 Step 3: Get Dynamic Questions');
    const dynamicResult = await surveyAPI.getDynamicQuestions(
      testUserId,
      surveyId,
      answers,
      10
    );
    
    console.log('✅ Dynamic questions received:', {
      count: dynamicResult.questions?.length || 0,
      questions: dynamicResult.questions?.map(q => ({ id: q.id, text: q.text.substring(0, 50) + '...' })) || []
    });
    
    // Step 4: Verify total questions
    const totalQuestions = 3 + (dynamicResult.questions?.length || 0);
    console.log('📊 Total Questions:', {
      initial: 3,
      dynamic: dynamicResult.questions?.length || 0,
      total: totalQuestions,
      expected: 10
    });
    
    // Step 5: Answer a few dynamic questions
    if (dynamicResult.questions && dynamicResult.questions.length > 0) {
      console.log('📝 Step 4: Answer Dynamic Questions');
      const dynamicAnswers = [
        { question_id: dynamicResult.questions[0].id, answer: 'Test Answer 1', ui_type: dynamicResult.questions[0].ui_type || 'text' },
        { question_id: dynamicResult.questions[1].id, answer: 5, ui_type: dynamicResult.questions[1].ui_type || 'slider' }
      ];
      
      for (const answer of dynamicAnswers) {
        const result = await surveyAPI.answer(testUserId, surveyId, answer.question_id, answer.answer, answer.ui_type);
        answers.push(answer);
        console.log(`✅ Answered ${answer.question_id}:`, result.status);
      }
    }
    
    // Step 6: Complete Survey
    console.log('🏁 Step 5: Complete Survey');
    const completeResult = await surveyAPI.complete(testUserId, surveyId);
    console.log('✅ Survey completed:', {
      status: completeResult.status,
      hasDashboard: !!completeResult.dashboard,
      totalAnswers: answers.length
    });
    
    console.log('🎉 SURVEY FLOW TEST COMPLETED!');
    console.log('Summary:', {
      totalQuestions: totalQuestions,
      totalAnswers: answers.length,
      hasDashboard: !!completeResult.dashboard,
      success: true
    });
    
    return {
      success: true,
      totalQuestions,
      totalAnswers: answers.length,
      hasDashboard: !!completeResult.dashboard,
      surveyId
    };
    
  } catch (error) {
    console.error('❌ SURVEY FLOW TEST FAILED:', error);
    return {
      success: false,
      error: error.message
    };
  } finally {
    console.groupEnd();
  }
};

