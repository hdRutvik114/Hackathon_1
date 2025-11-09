import { motion } from 'framer-motion';
import { useAccessibilityColors } from '../../hooks/useAccessibilityColors';

const QuestionCard = ({ question, onAnswer, selectedAnswer, setSelectedAnswer, isAnswered, isSubmitting = false, onNext, showNextButton = true }) => {
  const { getBackgroundColor, getTextColor, getLayoutColor } = useAccessibilityColors();
  
  // Validate question object
  if (!question || !question.id) {
    console.error('QuestionCard: Invalid question object', question);
    return (
      <div className={`p-4 ${getLayoutColor('cardBorder')} rounded-lg ${getLayoutColor('card')}`}>
        <p className={`${getTextColor('error')}`}>Invalid question data</p>
      </div>
    );
  }

  // Handle both 'type' and 'ui_type' for compatibility
  const questionType = question.type || question.ui_type;
  
  console.log('QuestionCard render:', {
    questionId: question.id,
    questionType,
    question,
    selectedAnswer,
    isAnswered
  });
  
  const handleAnswer = (answer) => {
    console.log('QuestionCard handleAnswer (selection only):', { 
      questionId: question.id, 
      answer, 
      questionType,
      questionText: question.text,
      currentAnswer: selectedAnswer
    });
    onAnswer(question.id, answer, questionType);
  };

  const renderQuestion = () => {
    try {
      switch (questionType) {
        case 'single_choice':
        case 'choice':
          // Ensure choices array exists
          const choices = question.choices || question.options || [];
          if (choices.length === 0) {
            console.log('Choice question has no choices, converting to text input:', question);
            // Convert to text input instead of showing error
            return (
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Your answer..."
                  value={selectedAnswer || ''}
                  onChange={(e) => {
                    setSelectedAnswer(e.target.value);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      handleAnswer(e.target.value.trim());
                    }
                  }}
                  className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-base sm:text-lg"
                  autoFocus
                />
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const currentValue = selectedAnswer || '';
                      if (currentValue.trim()) {
                        handleAnswer(currentValue.trim());
                      }
                    }}
                    disabled={!selectedAnswer || !selectedAnswer.trim()}
                    className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-all duration-200 text-sm sm:text-base ${
                      selectedAnswer && selectedAnswer.trim()
                        ? 'bg-primary hover:bg-primary/90 text-white transform hover:scale-105'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Submit Answer
                  </button>
                </div>
              </div>
            );
          }
          
          return (
            <div className="space-y-3">
              {choices.map((choice, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(choice)}
                className={`w-full p-3 sm:p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                  selectedAnswer === choice
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm sm:text-base pr-2">{choice}</span>
                  {selectedAnswer === choice && (
                    <svg className="w-5 h-5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        );
        break;

      case 'multi_choice':
          // Ensure choices array exists
          const multiChoices = question.choices || question.options || [];
          if (multiChoices.length === 0) {
            console.log('Multi-choice question has no choices, converting to text input:', question);
            // Convert to text input instead of showing error
            return (
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Your answer..."
                  value={selectedAnswer || ''}
                  onChange={(e) => {
                    setSelectedAnswer(e.target.value);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      handleAnswer(e.target.value.trim());
                    }
                  }}
                  className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-base sm:text-lg"
                  autoFocus
                />
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const currentValue = selectedAnswer || '';
                      if (currentValue.trim()) {
                        handleAnswer(currentValue.trim());
                      }
                    }}
                    disabled={!selectedAnswer || !selectedAnswer.trim()}
                    className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-all duration-200 text-sm sm:text-base ${
                      selectedAnswer && selectedAnswer.trim()
                        ? 'bg-primary hover:bg-primary/90 text-white transform hover:scale-105'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Submit Answer
                  </button>
                </div>
              </div>
            );
          }
          
          return (
            <div className="space-y-3">
              {multiChoices.map((choice, index) => {
                // Ensure selectedAnswer is an array for multi-choice questions
                const currentAnswers = Array.isArray(selectedAnswer) ? selectedAnswer : [];
                const isSelected = currentAnswers.includes(choice);
                
                return (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      const newAnswers = isSelected
                        ? currentAnswers.filter(a => a !== choice)
                        : [...currentAnswers, choice];
                      console.log('Multi-choice answer:', { choice, currentAnswers, newAnswers, isSelected });
                      handleAnswer(newAnswers);
                    }}
                  className={`w-full p-3 sm:p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm sm:text-base pr-2">{choice}</span>
                    {isSelected && (
                      <svg className="w-5 h-5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        );
        break;

      case 'multi_choice_freeform':
        // Ensure choices array exists
        const freeformChoices = question.choices_example || question.choices || question.options || [];
        if (freeformChoices.length === 0) {
          return (
            <div className="p-4 border border-yellow-300 rounded-lg bg-yellow-50">
              <p className="text-yellow-600">No choices available for this question</p>
              <p className="text-sm text-yellow-500 mt-2">Question: {question.text}</p>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {freeformChoices.map((choice, index) => {
                // Ensure selectedAnswer is an array for multi-choice questions
                const currentAnswers = Array.isArray(selectedAnswer) ? selectedAnswer : [];
                const isSelected = currentAnswers.includes(choice);
                
                return (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      const newAnswers = isSelected
                        ? currentAnswers.filter(a => a !== choice)
                        : [...currentAnswers, choice];
                      console.log('Multi-choice freeform answer:', { choice, currentAnswers, newAnswers, isSelected });
                      handleAnswer(newAnswers);
                    }}
                    className={`p-3 text-left rounded-lg border-2 transition-all duration-200 ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{choice}</span>
                      {isSelected && (
                        <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <div className="mt-4">
              <input
                type="text"
                placeholder="Add your own option..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    const currentAnswers = Array.isArray(selectedAnswer) ? selectedAnswer : [];
                    const newAnswers = [...currentAnswers, e.target.value.trim()];
                    console.log('Adding custom freeform option:', { custom: e.target.value.trim(), currentAnswers, newAnswers });
                    handleAnswer(newAnswers);
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </div>
        );
        break;

      case 'multi_free_text':
        return (
          <div className="space-y-3">
            {[1, 2, 3].map((index) => {
              const currentAnswers = Array.isArray(selectedAnswer) ? selectedAnswer : [];
              return (
                <input
                  key={index}
                  type="text"
                  placeholder={`Option ${index}...`}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  onChange={(e) => {
                    const newAnswers = [...currentAnswers];
                    newAnswers[index - 1] = e.target.value;
                    const filteredAnswers = newAnswers.filter(a => a && a.trim());
                    console.log('Multi free text answer:', { index, value: e.target.value, currentAnswers, newAnswers, filteredAnswers });
                    handleAnswer(filteredAnswers);
                  }}
                  value={currentAnswers[index - 1] || ''}
                />
              );
            })}
          </div>
        );
        break;

      case 'slider':
        console.log('Rendering slider question:', question);
        console.log('Slider props:', { onAnswer, selectedAnswer, isSubmitting, isAnswered });
        const min = question.min || 1;
        const max = question.max || 10;
        const minLabel = question.min_label || 'Low';
        const maxLabel = question.max_label || 'High';
        const defaultValue = Math.floor((min + max) / 2);
        const currentValue = selectedAnswer || defaultValue;
        console.log('Slider values:', { min, max, minLabel, maxLabel, currentValue });
        
        return (
          <div className="space-y-4">
            <div className="px-4">
              <input
                type="range"
                min={min}
                max={max}
                value={currentValue}
                onChange={(e) => {
                  // Only update the selected answer, don't submit immediately
                  setSelectedAnswer(parseInt(e.target.value));
                }}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #6366F1 0%, #6366F1 ${((currentValue - min) / (max - min)) * 100}%, #E5E7EB ${((currentValue - min) / (max - min)) * 100}%, #E5E7EB 100%)`
                }}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>{minLabel}</span>
              <span className="font-semibold text-primary text-lg">{currentValue}</span>
              <span>{maxLabel}</span>
            </div>
            <div className="text-center text-sm text-gray-500 mt-2">
              Selected: <span className="font-semibold text-primary">{currentValue}</span> - Click "Submit Answer" to continue
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Slider submit button clicked with value:', currentValue);
                  console.log('Slider question:', question);
                  console.log('isSubmitting:', isSubmitting);
                  console.log('onAnswer function:', onAnswer);
                  console.log('handleAnswer function:', handleAnswer);
                  handleAnswer(currentValue);
                }}
                disabled={isSubmitting}
                className={`px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold transition-all duration-200 text-base sm:text-lg ${
                  !isSubmitting
                    ? `${getBackgroundColor('success')} hover:${getBackgroundColor('success', 'dark')} text-white transform hover:scale-105 shadow-lg`
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                style={{
                  minWidth: '150px',
                  minHeight: '50px',
                  zIndex: 10
                }}
                type="button"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Answer'}
              </button>
            </div>
          </div>
        );
        break;

      case 'short_text':
        case 'text':
          return (
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Your answer..."
                value={selectedAnswer || ''}
                onChange={(e) => {
                  // Only update the selected answer, don't call handleAnswer on every keystroke
                  setSelectedAnswer(e.target.value);
                }}
                onKeyPress={(e) => {
                  // Call handleAnswer when user presses Enter
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    handleAnswer(e.target.value.trim());
                  }
                }}
                className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-base sm:text-lg"
                autoFocus
              />
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    const currentValue = selectedAnswer || '';
                    if (currentValue.trim()) {
                      handleAnswer(currentValue.trim());
                    }
                  }}
                  disabled={!selectedAnswer || !selectedAnswer.trim() || isSubmitting}
                  className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    selectedAnswer && selectedAnswer.trim() && !isSubmitting
                      ? 'bg-primary hover:bg-primary/90 text-white transform hover:scale-105'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Answer'}
                </button>
              </div>
            </div>
          );
        break;

      default:
        return (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Your answer..."
              value={selectedAnswer || ''}
              onChange={(e) => {
                // Only update the selected answer, don't call handleAnswer on every keystroke
                setSelectedAnswer(e.target.value);
              }}
              onKeyPress={(e) => {
                // Call handleAnswer when user presses Enter
                if (e.key === 'Enter' && e.target.value.trim()) {
                  handleAnswer(e.target.value.trim());
                }
              }}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
              autoFocus
            />
            <div className="flex justify-end">
              <button
                onClick={() => {
                  const currentValue = selectedAnswer || '';
                  if (currentValue.trim()) {
                    handleAnswer(currentValue.trim());
                  }
                }}
                disabled={!selectedAnswer || !selectedAnswer.trim()}
                className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 ${
                  selectedAnswer && selectedAnswer.trim()
                    ? 'bg-primary hover:bg-primary/90 text-white transform hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Submit Answer
              </button>
            </div>
          </div>
        );
      }
    } catch (error) {
      console.error('Error in QuestionCard renderQuestion:', error);
      return (
        <div className={`p-4 ${getLayoutColor('cardBorder')} rounded-lg ${getLayoutColor('card')}`}>
          <p className={`${getTextColor('error')}`}>Error rendering question: {error.message}</p>
          <p className={`text-sm ${getTextColor('error', 'dark')} mt-2`}>Question Type: {questionType}</p>
        </div>
      );
    }
  };  

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`${getLayoutColor('card')} rounded-xl ${getLayoutColor('shadow')} ${getLayoutColor('cardBorder')} p-6 sm:p-8`}
    >
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-textPrimary mb-2 leading-tight">
          {question.text}
        </h2>
        {question.choices_example && question.type === 'multi_choice_freeform' && (
          <p className="text-textSecondary text-sm sm:text-base">
            Choose from the options below or add your own
          </p>
        )}
      </div>

      <div className="space-y-4">
        {renderQuestion()}
      </div>

      {/* Next Button */}
      {showNextButton && onNext && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={onNext}
            disabled={!selectedAnswer || (Array.isArray(selectedAnswer) && selectedAnswer.length === 0) || isSubmitting}
            className={`px-8 py-3 rounded-lg font-semibold text-lg transition-all duration-200 flex items-center space-x-2 ${
              selectedAnswer && (Array.isArray(selectedAnswer) ? selectedAnswer.length > 0 : selectedAnswer.trim()) && !isSubmitting
                ? 'bg-primary hover:bg-primary/90 text-white transform hover:scale-105 shadow-lg'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>Next</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      )}

      {isAnswered && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 p-3 bg-green-50 border border-green-200 rounded-lg"
        >
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-green-700 font-medium">Answer saved!</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default QuestionCard;
