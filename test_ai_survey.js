#!/usr/bin/env node

/**
 * Complete AI Survey Flow Test
 * Tests the entire AI-powered survey system according to now.json specification
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testAISurveyFlow() {
  console.log('🚀 Starting AI Survey Flow Test...\n');
  
  try {
    // Step 1: Start survey
    console.log('1️⃣ Starting survey...');
    const startResponse = await axios.post(`${API_BASE}/survey/start`, {
      user_id: 'test_user_ai',
      survey_type: 'beginner',
      language: 'en'
    });
    
    if (!startResponse.data.success) {
      throw new Error('Failed to start survey');
    }
    
    const sessionId = startResponse.data.sessionId;
    const questions = startResponse.data.questions;
    
    console.log('✅ Survey started successfully');
    console.log(`📝 Session ID: ${sessionId}`);
    console.log(`❓ Initial questions: ${questions.length}`);
    console.log(`🔢 Total questions expected: 13\n`);
    
    // Step 2: Answer all 3 predefined questions
    console.log('2️⃣ Answering predefined questions...');
    const predefinedAnswers = [
      { questionId: 'q-1', answer: 'Computer Science' },
      { questionId: 'q-2', answer: 'Creativity' },
      { questionId: 'q-3', answer: 'Computers' }
    ];
    
    for (const answer of predefinedAnswers) {
      const answerResponse = await axios.post(`${API_BASE}/survey/answer`, {
        sessionId,
        questionId: answer.questionId,
        answer: answer.answer
      });
      
      if (!answerResponse.data.success) {
        throw new Error(`Failed to answer question ${answer.questionId}`);
      }
      
      console.log(`✅ Answered ${answer.questionId}: ${answer.answer}`);
    }
    
    // Step 3: Get AI-generated questions (10 more questions)
    console.log('\n3️⃣ Getting AI-generated questions...');
    let questionCount = 3; // We already have 3 predefined questions
    
    while (questionCount < 13) {
      const nextResponse = await axios.post(`${API_BASE}/survey/next`, {
        sessionId
      });
      
      if (!nextResponse.data.success) {
        throw new Error('Failed to get next question');
      }
      
      if (nextResponse.data.completed) {
        console.log('✅ All questions completed');
        break;
      }
      
      const question = nextResponse.data.question;
      questionCount++;
      
      console.log(`✅ Got AI question ${questionCount}: ${question.text}`);
      console.log(`   Type: ${question.type}`);
      if (question.options) {
        console.log(`   Options: ${question.options.length}`);
      }
      
      // Answer the question
      let answer = 'Test answer';
      if (question.type === 'mcq' && question.options) {
        answer = question.options[0]; // Pick first option
      } else if (question.type === 'slider') {
        answer = Math.floor((question.min + question.max) / 2).toString();
      }
      
      const answerResponse = await axios.post(`${API_BASE}/survey/answer`, {
        sessionId,
        questionId: question.id,
        answer: answer
      });
      
      if (!answerResponse.data.success) {
        throw new Error(`Failed to answer AI question ${question.id}`);
      }
      
      console.log(`   ✅ Answered: ${answer}\n`);
    }
    
    // Step 4: Complete survey and get AI analysis
    console.log('4️⃣ Completing survey and getting AI analysis...');
    const completeResponse = await axios.post(`${API_BASE}/survey/complete`, {
      sessionId
    });
    
    if (!completeResponse.data.success) {
      throw new Error('Failed to complete survey');
    }
    
    const analysis = completeResponse.data.analysis;
    console.log('✅ Survey completed successfully!');
    console.log('\n📊 AI Analysis Results:');
    console.log('='.repeat(50));
    console.log(`👤 Profile Summary: ${analysis.profile_summary}`);
    console.log(`🎯 Best Match: ${analysis.best_match_overall.career_name} (${analysis.best_match_overall.match_percent}%)`);
    console.log(`⏱️ Timeline to Entry: ${analysis.timeline_to_entry_months} months`);
    console.log(`💼 Recommended Careers: ${analysis.recommended_careers.length}`);
    
    analysis.recommended_careers.forEach((career, index) => {
      console.log(`\n${index + 1}. ${career.career_name} (${career.match_percent}%)`);
      console.log(`   💰 Salary: ₹${career.salary_range_INR.low.toLocaleString()} - ₹${career.salary_range_INR.high.toLocaleString()}`);
      console.log(`   📈 Demand: ${career.demand_score}/100`);
      console.log(`   🏠 Remote: ${career.remote_ratio}%`);
      console.log(`   ⚖️ Work-Life Balance: ${career.work_life_balance}/100`);
      console.log(`   📚 Resources: ${career.resources.length} available`);
    });
    
    console.log('\n🎉 AI Survey Flow Test Completed Successfully!');
    console.log('='.repeat(50));
    console.log('✅ All endpoints working correctly');
    console.log('✅ AI question generation working');
    console.log('✅ AI analysis generation working');
    console.log('✅ Complete survey flow functional');
    
    return true;
    
  } catch (error) {
    console.error('\n❌ Test Failed:');
    console.error(`Error: ${error.message}`);
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Data: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    return false;
  }
}

// Run the test
if (require.main === module) {
  testAISurveyFlow()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner error:', error);
      process.exit(1);
    });
}

module.exports = { testAISurveyFlow };

