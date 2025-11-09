import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import SurveyWizard from '../components/survey/SurveyWizard';

const SurveyPage = () => {
  const { t } = useTranslation();
  const { getAccessibilityClasses, getBackgroundColor, getGradientColor, getLayoutColor } = useAccessibilityColors();
  const [surveyType, setSurveyType] = useState(null);
  const [isStarting, setIsStarting] = useState(false);

  const handleSurveyTypeSelect = (type) => {
    if (isStarting) {
      console.log('🔄 Survey already starting, ignoring click');
      return;
    }
    
    console.log(`🚀 Starting ${type} survey...`);
    setIsStarting(true);
    setSurveyType(type);
    
    // Reset the starting state after a delay
    setTimeout(() => setIsStarting(false), 1000);
  };

  if (surveyType) {
    return <SurveyWizard surveyType={surveyType} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`min-h-screen ${getLayoutColor('section')} py-12`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-textPrimary mb-4">
            {t('survey.title')}
          </h1>
          <p className="text-xl text-textSecondary">
            {t('survey.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Beginner Survey */}
          <motion.div
            whileHover={{ scale: isStarting ? 1 : 1.02 }}
            whileTap={{ scale: isStarting ? 1 : 0.98 }}
            onClick={() => handleSurveyTypeSelect('beginner')}
            className={`bg-white rounded-xl shadow-lg p-8 cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary/20 ${
              isStarting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-textPrimary mb-3">
                {t('survey.beginner.title')}
              </h2>
              <p className="text-textSecondary mb-6">
                {t('survey.beginner.description')}
              </p>
              <div className="space-y-2 text-sm text-textSecondary">
                <div className="flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('survey.beginner.features.basicAssessment')}
                </div>
                <div className="flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('survey.beginner.features.careerExploration')}
                </div>
                <div className="flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('survey.beginner.features.questionCount')}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Experienced Survey */}
          <motion.div
            whileHover={{ scale: isStarting ? 1 : 1.02 }}
            whileTap={{ scale: isStarting ? 1 : 0.98 }}
            onClick={() => handleSurveyTypeSelect('experienced')}
            className={`bg-white rounded-xl shadow-lg p-8 cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary/20 ${
              isStarting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-textPrimary mb-3">
                {t('survey.experienced.title')}
              </h2>
              <p className="text-textSecondary mb-6">
                {t('survey.experienced.description')}
              </p>
              <div className="space-y-2 text-sm text-textSecondary">
                <div className="flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('survey.experienced.features.skillsAssessment')}
                </div>
                <div className="flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('survey.experienced.features.careerTransition')}
                </div>
                <div className="flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('survey.experienced.features.questionCount')}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="text-center mt-8">
          <p className="text-textSecondary text-sm">
            {t('survey.footer')}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default SurveyPage;


