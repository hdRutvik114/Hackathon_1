import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useSurveyStore = create(
  persist(
    (set, get) => ({
      // Survey state
      currentSurvey: null,
      surveyAnswers: [],
      currentQuestionIndex: 0,
      surveyStatus: 'idle', // 'idle', 'active', 'completed'
      
      // User state
      userId: null,
      userLanguage: 'en',
      
      // Dashboard state
      currentDashboard: null,
      dashboardHistory: [],
      
      // UI state
      isLoading: false,
      error: null,
      hasFetchedDynamicQuestions: false,
      
      // Actions
      setUserId: (userId) => set({ userId }),
      
      setLanguage: (language) => set({ userLanguage: language }),
      
      startSurvey: (surveyData, resetAnswers = true) => {
        console.log('🔄 STORE - startSurvey called with:', {
          surveyData,
          surveyId: surveyData?.survey_id,
          hasSurveyId: !!surveyData?.survey_id,
          resetAnswers
        });
        
        return set((state) => {
          const newState = {
            currentSurvey: surveyData,
            surveyAnswers: resetAnswers ? [] : state.surveyAnswers,
            currentQuestionIndex: resetAnswers ? 0 : state.currentQuestionIndex,
            surveyStatus: 'active',
            hasFetchedDynamicQuestions: resetAnswers ? false : state.hasFetchedDynamicQuestions,
            error: null
          };
          
          console.log('🔄 STORE - startSurvey state update:', {
            previousIndex: state.currentQuestionIndex,
            newIndex: newState.currentQuestionIndex,
            resetAnswers,
            surveyAnswersLength: newState.surveyAnswers.length
          });
          
          return newState;
        });
      },
      
      updateSurveyQuestions: (newQuestions) => set((state) => {
        if (!state.currentSurvey) return state;
        
        console.log('🔄 Updating survey questions:', {
          currentQuestions: state.currentSurvey.questions.length,
          newQuestions: newQuestions.length,
          currentIndex: state.currentQuestionIndex
        });
        
        const updatedSurvey = {
          ...state.currentSurvey,
          questions: [...state.currentSurvey.questions, ...newQuestions]
        };
        
        // Ensure the current question index is valid
        const maxIndex = updatedSurvey.questions.length - 1;
        const newIndex = Math.min(state.currentQuestionIndex, maxIndex);
        
        console.log('✅ Survey questions updated:', {
          totalQuestions: updatedSurvey.questions.length,
          oldIndex: state.currentQuestionIndex,
          newIndex: newIndex,
          maxIndex: maxIndex,
          currentQuestion: updatedSurvey.questions[newIndex]?.id || 'none'
        });
        
        return {
          currentSurvey: updatedSurvey,
          currentQuestionIndex: newIndex
        };
      }),
      
      addAnswer: (questionId, answer, uiType) => set((state) => {
        console.log('📝 Adding answer:', {
          questionId,
          answer,
          uiType,
          currentIndex: state.currentQuestionIndex,
          totalQuestions: state.currentSurvey?.questions?.length
        });
        
        const newIndex = state.currentQuestionIndex + 1;
        const maxIndex = state.currentSurvey?.questions?.length ? state.currentSurvey.questions.length - 1 : 0;
        
        // Ensure the new index doesn't exceed the available questions
        const safeIndex = Math.min(newIndex, maxIndex);
        
        console.log('📝 Index calculation:', {
          newIndex,
          maxIndex,
          safeIndex,
          willExceedBounds: newIndex > maxIndex
        });
        
        return {
          surveyAnswers: [
            ...state.surveyAnswers,
            {
              question_id: questionId,
              answer,
              ui_type: uiType,
              timestamp: new Date().toISOString()
            }
          ],
          currentQuestionIndex: safeIndex
        };
      }),
      
      completeSurvey: (dashboard) => set({
        currentDashboard: dashboard,
        surveyStatus: 'completed',
        currentQuestionIndex: 0
      }),
      
      setDashboard: (dashboard) => set({ currentDashboard: dashboard }),
      
      setDashboardHistory: (history) => set({ dashboardHistory: history }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      setError: (error) => set({ error }),
      
      clearError: () => set({ error: null }),
      
      setHasFetchedDynamicQuestions: (value) => set({ hasFetchedDynamicQuestions: value }),
      
      setCurrentQuestionIndex: (index) => set((state) => {
        console.log('🔄 Setting current question index:', {
          oldIndex: state.currentQuestionIndex,
          newIndex: index,
          totalQuestions: state.currentSurvey?.questions?.length
        });
        return { currentQuestionIndex: index };
      }),
      
      resetSurvey: () => set({
        currentSurvey: null,
        surveyAnswers: [],
        currentQuestionIndex: 0,
        surveyStatus: 'idle',
        error: null,
        hasFetchedDynamicQuestions: false
      }),
      
      // Getters
      getCurrentQuestion: () => {
        const state = get();
        const question = state.currentSurvey?.questions?.[state.currentQuestionIndex];
        
        console.log('🔍 getCurrentQuestion:', {
          hasSurvey: !!state.currentSurvey,
          hasQuestions: !!state.currentSurvey?.questions,
          questionsLength: state.currentSurvey?.questions?.length,
          currentIndex: state.currentQuestionIndex,
          question: question ? { id: question.id, text: question.text.substring(0, 50) + '...' } : null,
          allQuestionIds: state.currentSurvey?.questions?.map(q => q.id) || []
        });
        
        if (!state.currentSurvey || !state.currentSurvey.questions) {
          console.log('❌ No survey or questions available');
          return null;
        }
        
        if (state.currentQuestionIndex >= state.currentSurvey.questions.length) {
          console.log('❌ Question index out of bounds:', {
            index: state.currentQuestionIndex,
            maxIndex: state.currentSurvey.questions.length - 1
          });
          return null;
        }
        
        console.log('✅ Returning question at index:', state.currentQuestionIndex);
        return question;
      },
      
      getProgress: () => {
        const state = get();
        if (!state.currentSurvey || !state.currentSurvey.questions) return 0;
        return Math.round((state.currentQuestionIndex / state.currentSurvey.questions.length) * 100);
      },
      
      isLastQuestion: () => {
        const state = get();
        if (!state.currentSurvey || !state.currentSurvey.questions) return false;
        return state.currentQuestionIndex >= state.currentSurvey.questions.length - 1;
      },
      
      canGoNext: () => {
        const state = get();
        const currentQuestion = state.getCurrentQuestion();
        if (!currentQuestion) return false;
        
        // Check if current question has been answered
        const hasAnswer = state.surveyAnswers.some(
          answer => answer.question_id === currentQuestion.id
        );
        
        return hasAnswer && !state.isLastQuestion();
      },
      
      canComplete: () => {
        const state = get();
        const currentQuestion = state.getCurrentQuestion();
        if (!currentQuestion) return false;
        
        // Check if current question has been answered
        const hasAnswer = state.surveyAnswers.some(
          answer => answer.question_id === currentQuestion.id
        );
        
        // Only allow completion if:
        // 1. Current question is answered
        // 2. We're on the last question
        // 3. We have at least 5 questions total (including dynamic questions)
        const hasEnoughQuestions = state.currentSurvey && state.currentSurvey.questions && 
          state.currentSurvey.questions.length >= 5;
        
        const canComplete = hasAnswer && state.isLastQuestion() && hasEnoughQuestions;
        
        console.log('canComplete check:', {
          hasAnswer,
          isLastQuestion: state.isLastQuestion(),
          hasEnoughQuestions,
          totalQuestions: state.currentSurvey?.questions?.length,
          currentQuestionIndex: state.currentQuestionIndex,
          canComplete
        });
        
        return canComplete;
      },

      // Clear survey data
      clearSurvey: () => {
        console.log('🧹 STORE - clearSurvey called');
        set({
          currentSurvey: null,
          surveyAnswers: [],
          currentQuestionIndex: 0,
          surveyStatus: 'idle',
          hasFetchedDynamicQuestions: false,
          error: null
        });
        console.log('🧹 STORE - clearSurvey completed');
      },

      // Force reset question index
      resetQuestionIndex: () => {
        console.log('🔄 STORE - resetQuestionIndex called');
        set((state) => ({
          ...state,
          currentQuestionIndex: 0
        }));
        console.log('🔄 STORE - resetQuestionIndex completed');
      },

      // Reset to initial state
      reset: () => set({
        currentSurvey: null,
        surveyAnswers: [],
        currentQuestionIndex: 0,
        surveyStatus: 'idle',
        userId: null,
        userLanguage: 'en',
        currentDashboard: null,
        dashboardHistory: [],
        isLoading: false,
        error: null,
        hasFetchedDynamicQuestions: false
      })
    }),
    {
      name: 'survey-storage',
      partialize: (state) => ({
        userId: state.userId,
        userLanguage: state.userLanguage,
        currentSurvey: state.currentSurvey,
        surveyAnswers: state.surveyAnswers,
        currentQuestionIndex: state.currentQuestionIndex,
        surveyStatus: state.surveyStatus,
        hasFetchedDynamicQuestions: state.hasFetchedDynamicQuestions,
        currentDashboard: state.currentDashboard,
        dashboardHistory: state.dashboardHistory
      })
    }
  )
);

export default useSurveyStore;
