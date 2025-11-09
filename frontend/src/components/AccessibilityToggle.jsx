import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';

const AccessibilityToggle = () => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    colorMode,
    setColorMode,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    patterns,
    setPatterns
  } = useAccessibility();
  const { getBackgroundColor } = useAccessibilityColors();

  const colorModes = [
    { value: 'default', label: 'Default', icon: '🎨' },
    { value: 'protanopia', label: 'Protanopia', icon: '🔴', description: 'Red-blind' },
    { value: 'deuteranopia', label: 'Deuteranopia', icon: '🟢', description: 'Green-blind' },
    { value: 'tritanopia', label: 'Tritanopia', icon: '🔵', description: 'Blue-blind' }
  ];

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Accessibility options"
      >
        <span className="text-lg">♿</span>
        <span className="text-sm font-medium">Accessibility</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          ▼
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 p-4 z-50"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Accessibility Settings</h3>
            
            {/* Color Blindness Modes */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Color Vision</h4>
              <div className="grid grid-cols-2 gap-2">
                {colorModes.map((mode) => (
                  <motion.button
                    key={mode.value}
                    onClick={() => setColorMode(mode.value)}
                    className={`p-3 rounded-lg text-left transition-all ${
                      colorMode === mode.value
                        ? 'bg-blue-100 border-2 border-blue-500 text-blue-900'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{mode.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{mode.label}</div>
                        {mode.description && (
                          <div className="text-xs text-gray-500">{mode.description}</div>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Accessibility Options */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-900">High Contrast</div>
                  <div className="text-xs text-gray-500">Enhanced contrast for better visibility</div>
                </div>
                <motion.button
                  onClick={() => setHighContrast(!highContrast)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    highContrast ? getBackgroundColor('primary') : 'bg-gray-300'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className="absolute top-1 w-4 h-4 bg-white rounded-full"
                    animate={{ x: highContrast ? 28 : 4 }}
                    transition={{ duration: 0.2 }}
                  />
                </motion.button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-900">Large Text</div>
                  <div className="text-xs text-gray-500">Increase text size for readability</div>
                </div>
                <motion.button
                  onClick={() => setLargeText(!largeText)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    largeText ? getBackgroundColor('primary') : 'bg-gray-300'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className="absolute top-1 w-4 h-4 bg-white rounded-full"
                    animate={{ x: largeText ? 28 : 4 }}
                    transition={{ duration: 0.2 }}
                  />
                </motion.button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-900">Pattern Overlays</div>
                  <div className="text-xs text-gray-500">Add patterns for color-blind users</div>
                </div>
                <motion.button
                  onClick={() => setPatterns(!patterns)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    patterns ? getBackgroundColor('primary') : 'bg-gray-300'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className="absolute top-1 w-4 h-4 bg-white rounded-full"
                    animate={{ x: patterns ? 28 : 4 }}
                    transition={{ duration: 0.2 }}
                  />
                </motion.button>
              </div>
            </div>

            {/* Pattern Preview */}
            {patterns && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="text-xs font-medium text-gray-700 mb-2">Pattern Preview:</div>
                <div className="flex space-x-2">
                  <div className="w-6 h-6 bg-green-400 rounded pattern-diagonal-lines"></div>
                  <div className="w-6 h-6 bg-blue-400 rounded pattern-dots"></div>
                  <div className="w-6 h-6 bg-purple-400 rounded pattern-crosshatch"></div>
                  <div className="w-6 h-6 bg-orange-400 rounded pattern-waves"></div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AccessibilityToggle;
