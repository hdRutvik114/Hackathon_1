import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import { Link } from 'react-router-dom';

const HistoryPage = () => {
  const { t } = useTranslation();
  const { getLayoutColor, getBackgroundColor, getTextColor, getGradientColor } = useAccessibilityColors();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      // For demo purposes, we'll simulate some history data
      // In a real app, this would fetch from an API
      setTimeout(() => {
        setHistory([
          {
            id: 1,
            date: '2024-01-15',
            career_match: 'Software Engineer',
            match_percent: 85,
            survey_type: 'Career Assessment'
          },
          {
            id: 2,
            date: '2024-01-01',
            career_match: 'Data Scientist',
            match_percent: 78,
            survey_type: 'Skills Assessment'
          },
          {
            id: 3,
            date: '2023-12-20',
            career_match: 'Product Manager',
            match_percent: 72,
            survey_type: 'Career Assessment'
          }
        ]);
        setLoading(false);
      }, 1000);
    } catch (err) {
      console.error('Error fetching history:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${getLayoutColor('section')} py-12`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen ${getLayoutColor('section')} py-12`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className={`${getLayoutColor('card')} p-8 rounded-lg shadow-lg`}>
              <h2 className="text-2xl font-bold text-textPrimary mb-4">Error Loading History</h2>
              <p className="text-textSecondary mb-6">{error}</p>
              <button
                onClick={fetchHistory}
                className={`inline-flex items-center px-6 py-3 ${getBackgroundColor('primary')} ${getTextColor('white')} font-semibold rounded-lg hover:opacity-90 transition-opacity duration-200`}
              >
                Try Again
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${getLayoutColor('section')} py-12`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-textPrimary mb-4">
            {t('history.title', 'Career History')}
          </h1>
          <p className="text-xl text-textSecondary">
            {t('history.subtitle', 'Track your career assessment progress over time')}
          </p>
        </motion.div>

        {/* History Timeline */}
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className={`${getLayoutColor('card')} p-8 rounded-lg shadow-lg`}>
              <h2 className="text-2xl font-bold text-textPrimary mb-4">No History Yet</h2>
              <p className="text-textSecondary mb-6">
                Complete your first survey to start tracking your career journey!
              </p>
              <Link
                to="/survey"
                className={`inline-flex items-center px-6 py-3 ${getBackgroundColor('primary')} ${getTextColor('white')} font-semibold rounded-lg hover:opacity-90 transition-opacity duration-200`}
              >
                Take Survey
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {history.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`${getLayoutColor('card')} p-6 rounded-lg shadow-lg border-l-4 border-primary`}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h3 className="text-xl font-semibold text-textPrimary">
                        {item.career_match}
                      </h3>
                      <span className={`px-3 py-1 ${getBackgroundColor('primary')} ${getTextColor('white')} rounded-full text-sm font-medium`}>
                        {item.match_percent}% Match
                      </span>
                    </div>
                    <p className="text-textSecondary mb-2">
                      {item.survey_type}
                    </p>
                    <p className="text-textSecondary text-sm">
                      Completed on {new Date(item.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  
                  <div className="mt-4 md:mt-0 md:ml-6">
                    <div className="flex space-x-2">
                      <Link
                        to={`/dashboard?dashboard_id=${item.id}`}
                        className={`px-4 py-2 ${getBackgroundColor('secondary')} ${getTextColor('primary')} font-medium rounded-lg hover:opacity-90 transition-opacity duration-200 text-sm`}
                      >
                        View Details
                      </Link>
                      {index > 0 && (
                        <button
                          onClick={() => {
                            // Compare with previous assessment
                            console.log('Compare with previous:', history[index - 1].id);
                          }}
                          className={`px-4 py-2 border border-primary text-primary font-medium rounded-lg hover:${getBackgroundColor('primary')} hover:${getTextColor('white')} transition-colors duration-200 text-sm`}
                        >
                          Compare
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-8"
        >
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/survey"
              className={`inline-flex items-center px-6 py-3 ${getBackgroundColor('primary')} ${getTextColor('white')} font-semibold rounded-lg hover:opacity-90 transition-opacity duration-200`}
            >
              Take New Assessment
            </Link>
            <Link
              to="/dashboard"
              className={`inline-flex items-center px-6 py-3 border-2 border-primary text-primary font-semibold rounded-lg hover:${getBackgroundColor('primary')} hover:${getTextColor('white')} transition-colors duration-200`}
            >
              View Dashboard
            </Link>
          </div>
        </motion.div>

        {/* Progress Chart Placeholder */}
        {history.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className={`${getLayoutColor('card')} p-8 rounded-lg shadow-lg mt-8`}
          >
            <h2 className="text-2xl font-bold text-textPrimary mb-6 text-center">
              Progress Over Time
            </h2>
            <div className="text-center text-textSecondary">
              <p>Chart visualization would go here</p>
              <p className="text-sm mt-2">
                Track your career match percentages and skill improvements over time
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;

