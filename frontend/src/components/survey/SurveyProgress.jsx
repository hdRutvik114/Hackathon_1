import { motion } from 'framer-motion';
import { useAccessibilityColors } from '../../hooks/useAccessibilityColors';

const SurveyProgress = ({ current, total, status }) => {
  const { getBackgroundColor, getTextColor, getLayoutColor } = useAccessibilityColors();
  const progress = Math.round((current / total) * 100);

  const getStatusMessage = () => {
    if (status === 'completed') return 'Survey completed! 🎉';
    if (current === 0) return 'Let\'s get started!';
    if (current < total / 2) return 'Great start! Keep going! 💪';
    if (current < total * 0.8) return 'You\'re doing great! Almost there!';
    return 'Final questions - you\'re almost done! 🏁';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`${getLayoutColor('card')} rounded-lg ${getLayoutColor('shadow')} ${getLayoutColor('cardBorder')} p-4 sm:p-6 mb-6 sm:mb-8`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-textPrimary">
            Question {current} of {total}
          </h3>
          <p className="text-textSecondary text-xs sm:text-sm">
            {getStatusMessage()}
          </p>
        </div>
        <div className="text-right">
          <span className={`text-xl sm:text-2xl font-bold ${getTextColor('primary')}`}>
            {progress}%
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${getBackgroundColor('primary')} to-${getBackgroundColor('secondary').replace('bg-', '')} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>

      {/* Progress Steps */}
      <div className="flex justify-between mt-4">
        {Array.from({ length: Math.min(total, 10) }, (_, index) => {
          const stepProgress = (index + 1) / Math.min(total, 10);
          const isCompleted = stepProgress <= progress / 100;
          const isCurrent = Math.floor(stepProgress * total) === current;
          
          return (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                isCompleted
                  ? getBackgroundColor('primary')
                  : isCurrent
                  ? `${getBackgroundColor('primary', 'light')} ring-2 ring-${getBackgroundColor('primary').replace('bg-', '')}/20`
                  : 'bg-gray-300'
              }`}
            />
          );
        })}
        {total > 10 && (
          <div className="text-xs text-gray-500 mt-1">
            +{total - 10} more
          </div>
        )}
      </div>

      {/* Time Estimate */}
      <div className="mt-4 text-center">
        <span className="text-xs sm:text-sm text-textSecondary">
          Estimated time remaining: {Math.max(1, Math.ceil((total - current) * 0.5))} minutes
        </span>
      </div>
    </motion.div>
  );
};

export default SurveyProgress;
