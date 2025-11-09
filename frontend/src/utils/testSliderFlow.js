// Test the slider question flow specifically
import { surveyAPI } from '../services/api';

export const testSliderFlow = async () => {
  console.group('🎯 TESTING SLIDER FLOW - SPECIFIC FIX');
  
  try {
    const testUserId = `slider_test_${Date.now()}`;
    let surveyId = null;
    let answers = [];
    
    // Step 1: Start Survey
    console.log('📋 Step 1: Start Survey');
    const surveyResult = await surveyAPI.start(testUserId, 'beginner', 'en');
    surveyId = surveyResult.survey_id;
    console.log('✅ Survey started with 3 initial questions:', surveyResult.questions.length);
    
    // Step 2: Answer bq1 and bq2
    console.log('📝 Step 2: Answer bq1 and bq2');
    const answer1 = await surveyAPI.answer(testUserId, surveyId, 'bq1', ['Science', 'Mathematics'], 'choice');
    const answer2 = await surveyAPI.answer(testUserId, surveyId, 'bq2', ['Creativity', 'High salary'], 'choice');
    answers.push({ question_id: 'bq1', answer: ['Science', 'Mathematics'] });
    answers.push({ question_id: 'bq2', answer: ['Creativity', 'High salary'] });
    console.log('✅ Answered bq1 and bq2');
    
    // Step 3: Answer bq3 (slider question) - This is where the issue occurs
    console.log('🎚️ Step 3: Answer bq3 (slider question)');
    const answer3 = await surveyAPI.answer(testUserId, surveyId, 'bq3', 'Computers', 'choice');
    answers.push({ question_id: 'bq3', answer: 'Computers' });
    console.log('✅ Answered bq3');
    
    // Step 4: Get Dynamic Questions (should return 7 more questions)
    console.log('🔄 Step 4: Get Dynamic Questions');
    const dynamicResult = await surveyAPI.getDynamicQuestions(
      testUserId,
      surveyId,
      answers,
      10
    );
    
    console.log('✅ Dynamic questions received:', {
      count: dynamicResult.questions?.length || 0,
      totalQuestions: 3 + (dynamicResult.questions?.length || 0),
      questions: dynamicResult.questions?.map(q => ({ 
        id: q.id, 
        text: q.text.substring(0, 50) + '...',
        type: q.type || q.ui_type
      })) || []
    });
    
    // Step 5: Answer first dynamic question (should be a slider)
    if (dynamicResult.questions && dynamicResult.questions.length > 0) {
      console.log('🎚️ Step 5: Answer First Dynamic Question');
      const firstDynamic = dynamicResult.questions[0];
      const dynamicAnswer = await surveyAPI.answer(
        testUserId, 
        surveyId, 
        firstDynamic.id, 
        5, // slider value
        firstDynamic.ui_type || 'slider'
      );
      answers.push({ 
        question_id: firstDynamic.id, 
        answer: 5,
        ui_type: firstDynamic.ui_type || 'slider'
      });
      console.log('✅ Answered first dynamic question:', firstDynamic.id);
    }
    
    // Step 6: Answer second dynamic question
    if (dynamicResult.questions && dynamicResult.questions.length > 1) {
      console.log('📝 Step 6: Answer Second Dynamic Question');
      const secondDynamic = dynamicResult.questions[1];
      const dynamicAnswer2 = await surveyAPI.answer(
        testUserId, 
        surveyId, 
        secondDynamic.id, 
        'Test Answer', 
        secondDynamic.ui_type || 'text'
      );
      answers.push({ 
        question_id: secondDynamic.id, 
        answer: 'Test Answer',
        ui_type: secondDynamic.ui_type || 'text'
      });
      console.log('✅ Answered second dynamic question:', secondDynamic.id);
    }
    
    // Step 7: Complete Survey
    console.log('🏁 Step 7: Complete Survey');
    const completeResult = await surveyAPI.complete(testUserId, surveyId);
    console.log('✅ Survey completed:', {
      status: completeResult.status,
      hasDashboard: !!completeResult.dashboard,
      totalAnswers: answers.length
    });
    
    console.log('🎉 SLIDER FLOW TEST COMPLETED!');
    console.log('Summary:', {
      totalQuestions: 3 + (dynamicResult.questions?.length || 0),
      totalAnswers: answers.length,
      hasDashboard: !!completeResult.dashboard,
      success: true
    });
    
    return {
      success: true,
      totalQuestions: 3 + (dynamicResult.questions?.length || 0),
      totalAnswers: answers.length,
      hasDashboard: !!completeResult.dashboard,
      surveyId,
      dynamicQuestions: dynamicResult.questions?.length || 0
    };
    
  } catch (error) {
    console.error('❌ SLIDER FLOW TEST FAILED:', error);
    return {
      success: false,
      error: error.message
    };
  } finally {
    console.groupEnd();
  }
};

