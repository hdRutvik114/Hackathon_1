import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAccessibilityColors } from '../../hooks/useAccessibilityColors';
import { surveyAPI } from '../../services/api';
import useSurveyStore from '../../store/surveyStore';
import QuestionCard from './QuestionCard';
import SurveyProgress from './SurveyProgress';

const SurveyWizard = ({ surveyType }) => {
  const { t } = useTranslation();
  const { getAccessibilityClasses, getBackgroundColor, getTextColor, getLayoutColor } = useAccessibilityColors();
  const { setUserId, completeSurvey: completeSurveyStore } = useSurveyStore();
  
  // State
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Start survey on mount
  useEffect(() => {
    startSurvey();
  }, [surveyType]);

  // Start survey: call /survey/start → returns sessionId + 3 predefined questions
  const startSurvey = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const userId = `user_${Date.now()}`;
      console.log('🆔 Generated userId for survey:', userId);
      
      // Store userId in the survey store
      setUserId(userId);
      
      const result = await surveyAPI.start(userId, surveyType);
      
      if (result.success) {
        setSessionId(result.sessionId);
        setQuestions(result.questions);
        setCurrentQuestionIndex(0);
        console.log('✅ Survey started successfully with userId:', userId);
      } else {
        setError(result.error || 'Failed to start survey');
      }
    } catch (err) {
      setError(err.message || 'Failed to start survey');
    } finally {
      setLoading(false);
    }
  };

  // Handle answer selection (just store the answer, don't submit yet)
  const handleAnswerSelect = (questionId, answer, questionType) => {
    console.log('Answer selected:', { questionId, answer, questionType });
    setCurrentAnswer(answer);
    setError(null);
  };

  // Handle next button click
  const handleNext = async () => {
    if (!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) {
      setError('Please select an answer before proceeding');
      return;
    }

    // Prevent duplicate submissions
    if (isSubmitting) {
      console.log('Already submitting, ignoring duplicate call');
      return;
    }
    
    try {
      setIsSubmitting(true);
      setError(null);

      const currentQuestion = questions[currentQuestionIndex];
      
      console.log('Submitting answer:', {
        questionId: currentQuestion.id,
        answer: currentAnswer,
        currentIndex: currentQuestionIndex,
        totalQuestions: questions.length
      });
      
      // On answer: POST /survey/answer (keeps answer in memory)
      await surveyAPI.answer(sessionId, currentQuestion.id, currentAnswer);
      
      // Add 1 second delay before fetching next question
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // then call /survey/next to fetch next AI-generated question
      const nextResult = await surveyAPI.next(sessionId);
      
      if (nextResult.success) {
        if (nextResult.completed) {
          // All questions completed
          console.log('Survey completed, all questions answered');
          setCompleted(true);
        } else {
          // Add new question to questions array
          console.log('Adding new question:', nextResult.question);
          setQuestions(prev => [...prev, nextResult.question]);
          setCurrentQuestionIndex(prev => prev + 1);
          setCurrentAnswer('');
        }
      } else {
        setError(nextResult.error || 'Failed to get next question');
      }
    } catch (err) {
      console.error('Error submitting answer:', err);
      setError(err.message || 'Failed to submit answer');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Complete survey
  const completeSurvey = async (lastAnswer = null) => {
    try {
      setLoading(true);
      setError(null);

      console.log('Completing survey with sessionId:', sessionId);
      console.log('Last answer for 5th question:', lastAnswer);
      
      // Show immediate feedback
      setAnalysis({
        profile_summary: "Analyzing your responses...",
        recommended_careers: [],
        best_match_overall: { career_name: "Processing...", match_percent: 0 },
        timeline_to_entry_months: 0,
        weekly_update_hint: "Please wait while we generate your personalized career analysis..."
      });
      
      // On final submit: POST /survey/complete → sends all answers to AI and requests analysis
      const result = await surveyAPI.complete(sessionId, lastAnswer);
      
      if (result.success) {
        console.log('Survey completed successfully, analysis received:', result.analysis);
        setAnalysis(result.analysis);
        setCompleted(true);
        
        // Store analysis in survey store for dashboard access
        completeSurveyStore(result.analysis);
        console.log('✅ Dashboard stored in survey store');
        
        // Navigate to dashboard after a short delay
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 2000);
      } else {
        setError(result.error || 'Failed to complete survey');
      }
    } catch (err) {
      console.error('Error completing survey:', err);
      setError(err.message || 'Failed to complete survey');
    } finally {
      setLoading(false);
    }
  };

  // Render loading state
  if (loading && !sessionId) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`min-h-screen ${getLayoutColor('section')} flex items-center justify-center`}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-textPrimary mb-2">Starting Survey...</h2>
          <p className="text-textSecondary">Please wait while we prepare your personalized questions</p>
        </div>
      </motion.div>
    );
  }

  // Render error state
  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`min-h-screen ${getLayoutColor('section')} flex items-center justify-center`}
      >
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">Something went wrong</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={startSurvey}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors duration-200"
            >
              Try Again
            </button>
          </div>
        </div>
      </motion.div>
    );
  }
    
  // Render completion state
  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`min-h-screen ${getLayoutColor('section')} py-12`}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-textPrimary mb-4">Survey Completed! 🎉</h1>
            <p className="text-xl text-textSecondary mb-8">
              Thank you for taking the time to complete our survey. Your responses will help us provide you with personalized career guidance.
            </p>
            
            {!analysis ? (
              <button
                onClick={completeSurvey}
                disabled={loading}
                className={`px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                  loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-primary hover:bg-primary/90 text-white transform hover:scale-105 shadow-lg'
                }`}
              >
                {loading ? 'Generating Analysis...' : 'Get Your Career Analysis'}
              </button>
            ) : (
              <div className="mt-8">
                <h2 className="text-3xl font-bold text-textPrimary mb-2">🎯 Your Career Analysis</h2>
                <p className="text-lg text-textSecondary mb-8">
                  {loading ? "Generating your personalized career guidance..." : "Based on your responses, here's your personalized career guidance:"}
                </p>
                
                {loading && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                    <div className="flex items-center space-x-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <div>
                        <h3 className="text-lg font-semibold text-blue-800">AI Analysis in Progress</h3>
                        <p className="text-blue-600">This usually takes 10-15 seconds. Please wait...</p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="bg-white rounded-xl shadow-lg p-8 text-left mb-8">
                  <div className="space-y-6">
                    {analysis && typeof analysis === 'object' ? (
                      <>
                        {analysis.profile_summary && (
                          <div className="border-l-4 border-blue-500 pl-4 mb-6">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">👤 Your Profile Summary</h3>
                            <p className="text-gray-700">{analysis.profile_summary}</p>
                          </div>
                        )}
                        
                        {analysis.best_match_overall && (
                          <div className="border-l-4 border-green-500 pl-4 mb-6">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">🎯 Best Career Match</h3>
                            <div className="bg-green-50 p-4 rounded-lg">
                              <h4 className="text-lg font-semibold text-green-800 mb-2">
                                {analysis.best_match_overall.career_name} ({analysis.best_match_overall.match_percent}% match)
                              </h4>
                            </div>
                          </div>
                        )}
                        
                        {analysis.recommended_careers && analysis.recommended_careers.length > 0 && (
                          <div className="border-l-4 border-purple-500 pl-4 mb-6">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">🚀 Top Career Recommendations</h3>
                            <div className="space-y-4">
                              {analysis.recommended_careers.slice(0, 3).map((career, index) => (
                                <div key={index} className="bg-purple-50 p-4 rounded-lg">
                                  <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-lg font-semibold text-purple-800">{career.career_name}</h4>
                                    <span className="bg-purple-200 text-purple-800 px-2 py-1 rounded-full text-sm font-semibold">
                                      {career.match_percent}% match
                                    </span>
                                  </div>
                                  <p className="text-gray-700 text-sm mb-2">
                                    Salary: ₹{career.salary_range_INR?.low?.toLocaleString() || 'N/A'} - ₹{career.salary_range_INR?.high?.toLocaleString() || 'N/A'}
                                  </p>
                                  <p className="text-gray-600 text-sm">
                                    Demand: {career.demand_score}/100 | Work-life balance: {career.work_life_balance}/100
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {analysis.timeline_to_entry_months && (
                          <div className="border-l-4 border-orange-500 pl-4 mb-6">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">⏰ Timeline to Entry</h3>
                            <p className="text-gray-700">
                              Approximately {analysis.timeline_to_entry_months} months to enter your recommended career field
                            </p>
                          </div>
                        )}
                        
                        {analysis.weekly_update_hint && (
                          <div className="border-l-4 border-indigo-500 pl-4 mb-6">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">💡 Weekly Update Hint</h3>
                            <p className="text-gray-700">{analysis.weekly_update_hint}</p>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="prose max-w-none">
                        <pre className="whitespace-pre-wrap text-sm text-textSecondary bg-gray-50 p-4 rounded-lg overflow-auto max-h-96">
                          {typeof analysis === 'string' ? analysis : JSON.stringify(analysis, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-center space-y-4">
                  <button
                    onClick={() => {
                      // Navigate to dashboard
                      window.location.href = '/dashboard';
                    }}
                    className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    View Your Dashboard
                  </button>
                  <p className="text-sm text-textSecondary">
                    Your analysis has been saved and will be displayed on the dashboard
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Render current question
  if (currentQuestionIndex >= questions.length) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`min-h-screen ${getLayoutColor('section')} flex items-center justify-center`}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-textPrimary mb-2">Loading Next Question...</h2>
          <p className="text-textSecondary">Please wait while we prepare your next question</p>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = 5; // Fixed 5 questions

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`min-h-screen ${getLayoutColor('section')} py-8`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Section */}
        <SurveyProgress 
          current={currentQuestionIndex + 1} 
          total={totalQuestions} 
          status={completed ? 'completed' : 'in_progress'} 
        />

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
          >
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-red-700 font-medium">{error}</span>
            </div>
          </motion.div>
        )}

        {/* Question Card */}
        <QuestionCard
          question={currentQuestion}
          onAnswer={handleAnswerSelect}
          selectedAnswer={currentAnswer}
          setSelectedAnswer={setCurrentAnswer}
          isAnswered={false}
          isSubmitting={isSubmitting}
          onNext={handleNext}
          showNextButton={true}
        />
      </div>
    </motion.div>
  );
};

export default SurveyWizard;