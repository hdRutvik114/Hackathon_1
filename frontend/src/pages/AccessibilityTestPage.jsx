import React from 'react';
import { motion } from 'framer-motion';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import { useAccessibility } from '../contexts/AccessibilityContext';

const AccessibilityTestPage = () => {
  const { getAccessibilityClasses, getBackgroundColor, getTextColor, getGradientColor, getPatternClass } = useAccessibilityColors();
  const { colorMode, highContrast, largeText, patterns } = useAccessibility();

  const colorTypes = ['primary', 'secondary', 'success', 'warning', 'error', 'info'];
  const variants = ['light', 'default', 'dark'];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-xl p-8 mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Accessibility Test Page</h1>
          <p className="text-gray-600 mb-8">
            Test all color blindness modes and accessibility features across the application.
          </p>

          {/* Current Settings Display */}
          <div className="bg-gray-100 rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Current Settings</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-sm text-gray-600">Color Mode</div>
                <div className="font-semibold text-lg">{colorMode}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600">High Contrast</div>
                <div className="font-semibold text-lg">{highContrast ? 'On' : 'Off'}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600">Large Text</div>
                <div className="font-semibold text-lg">{largeText ? 'On' : 'Off'}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600">Patterns</div>
                <div className="font-semibold text-lg">{patterns ? 'On' : 'Off'}</div>
              </div>
            </div>
          </div>

          {/* Color Palette Test */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-6">Color Palette Test</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {colorTypes.map((colorType) => (
                <div key={colorType} className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-4 capitalize">{colorType} Colors</h3>
                  <div className="space-y-3">
                    {variants.map((variant) => (
                      <div key={variant} className="flex items-center space-x-3">
                        <div 
                          className={`w-12 h-12 rounded-lg ${getBackgroundColor(colorType, variant)}`}
                        ></div>
                        <div className="flex-1">
                          <div className="font-medium capitalize">{variant}</div>
                          <div className="text-sm text-gray-500">
                            {getBackgroundColor(colorType, variant)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Button Test */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-6">Button Test</h2>
            <div className="flex flex-wrap gap-4">
              {colorTypes.map((colorType) => (
                <button
                  key={colorType}
                  className={`px-6 py-3 rounded-lg font-semibold text-white transition-all hover:scale-105 ${getBackgroundColor(colorType)} hover:${getBackgroundColor(colorType, 'dark')}`}
                >
                  {colorType.charAt(0).toUpperCase() + colorType.slice(1)} Button
                </button>
              ))}
            </div>
          </div>

          {/* Text Color Test */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-6">Text Color Test</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {colorTypes.map((colorType) => (
                <div key={colorType} className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className={`text-lg font-semibold mb-2 ${getTextColor(colorType)}`}>
                    {colorType.charAt(0).toUpperCase() + colorType.slice(1)} Text
                  </h3>
                  <p className={`${getTextColor(colorType)}`}>
                    This is sample text in {colorType} color. It should be clearly visible and readable.
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Pattern Test */}
          {patterns && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-6">Pattern Test</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {['entry', 'mid', 'senior', 'expert', 'specialization'].map((patternType) => (
                  <div key={patternType} className="text-center">
                    <div 
                      className={`w-20 h-20 rounded-lg ${getBackgroundColor('primary')} ${getPatternClass(patternType)} mx-auto mb-2`}
                    ></div>
                    <div className="text-sm font-medium capitalize">{patternType}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gradient Test */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-6">Gradient Test</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {colorTypes.map((colorType) => (
                <div key={colorType} className="text-center">
                  <div 
                    className={`w-32 h-32 rounded-xl bg-gradient-to-r ${getGradientColor(colorType)} mx-auto mb-2`}
                  ></div>
                  <div className="font-medium capitalize">{colorType} Gradient</div>
                </div>
              ))}
            </div>
          </div>

          {/* Career Map Simulation */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-6">Career Map Simulation</h2>
            <div className="bg-gray-100 rounded-xl p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { type: 'entry', label: 'Entry Level', pattern: 'entry' },
                  { type: 'mid', label: 'Mid Level', pattern: 'mid' },
                  { type: 'senior', label: 'Senior Level', pattern: 'senior' },
                  { type: 'expert', label: 'Expert Level', pattern: 'expert' }
                ].map((level) => (
                  <div key={level.type} className="text-center">
                    <div 
                      className={`w-24 h-24 rounded-2xl ${getBackgroundColor(level.type === 'entry' ? 'success' : level.type === 'mid' ? 'primary' : level.type === 'senior' ? 'secondary' : 'warning')} ${getPatternClass(level.pattern)} mx-auto mb-2 flex items-center justify-center text-white font-bold`}
                    >
                      {level.label.split(' ')[0]}
                    </div>
                    <div className="text-sm font-medium">{level.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Accessibility Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-blue-900 mb-4">How to Test</h2>
            <div className="space-y-2 text-blue-800">
              <p>1. Use the accessibility toggle in the header to switch between color modes</p>
              <p>2. Test Protanopia (red-blind), Deuteranopia (green-blind), and Tritanopia (blue-blind) modes</p>
              <p>3. Enable high contrast mode for better visibility</p>
              <p>4. Enable large text mode for better readability</p>
              <p>5. Enable pattern overlays to see visual differentiation</p>
              <p>6. All colors should be distinguishable and accessible in each mode</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AccessibilityTestPage;
