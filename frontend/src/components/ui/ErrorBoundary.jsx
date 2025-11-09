import React from 'react';
import { motion } from 'framer-motion';

const ErrorBoundary = ({ 
  error, 
  onRetry, 
  onDismiss, 
  retryable = false, 
  title = "Something went wrong",
  showDetails = false 
}) => {
  if (!error) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg"
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-red-800">{title}</h3>
          <div className="mt-2 text-sm text-red-700">
            <p>{error.message || 'An unexpected error occurred'}</p>
            
            {showDetails && error.details && (
              <details className="mt-2">
                <summary className="cursor-pointer text-red-600 hover:text-red-800">
                  Technical Details
                </summary>
                <pre className="mt-2 text-xs bg-red-100 p-2 rounded overflow-auto">
                  {JSON.stringify(error.details, null, 2)}
                </pre>
              </details>
            )}
          </div>
          
          <div className="mt-3 flex space-x-2">
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="text-sm text-red-600 hover:text-red-800 underline"
              >
                Dismiss
              </button>
            )}
            
            {retryable && onRetry && (
              <button
                onClick={onRetry}
                className="text-sm text-red-600 hover:text-red-800 underline font-medium"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ErrorBoundary;

