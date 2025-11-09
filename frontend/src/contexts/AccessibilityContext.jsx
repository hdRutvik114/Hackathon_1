import React, { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext();

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

export const AccessibilityProvider = ({ children }) => {
  const [colorMode, setColorMode] = useState('default');
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [patterns, setPatterns] = useState(false);

  // Load preferences from localStorage
  useEffect(() => {
    const savedColorMode = localStorage.getItem('colorMode') || 'default';
    const savedHighContrast = localStorage.getItem('highContrast') === 'true';
    const savedLargeText = localStorage.getItem('largeText') === 'true';
    const savedPatterns = localStorage.getItem('patterns') === 'true';

    setColorMode(savedColorMode);
    setHighContrast(savedHighContrast);
    setLargeText(savedLargeText);
    setPatterns(savedPatterns);
  }, []);

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('colorMode', colorMode);
    localStorage.setItem('highContrast', highContrast.toString());
    localStorage.setItem('largeText', largeText.toString());
    localStorage.setItem('patterns', patterns.toString());
  }, [colorMode, highContrast, largeText, patterns]);

  // Apply accessibility classes to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Remove all accessibility classes
    root.classList.remove(
      'color-blind-protanopia',
      'color-blind-deuteranopia', 
      'color-blind-tritanopia',
      'high-contrast',
      'large-text',
      'patterns-enabled'
    );

    // Apply current settings
    if (colorMode !== 'default') {
      root.classList.add(`color-blind-${colorMode}`);
    }
    if (highContrast) {
      root.classList.add('high-contrast');
    }
    if (largeText) {
      root.classList.add('large-text');
    }
    if (patterns) {
      root.classList.add('patterns-enabled');
    }
  }, [colorMode, highContrast, largeText, patterns]);

  const value = {
    colorMode,
    setColorMode,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
    patterns,
    setPatterns,
    // Helper function to get color-blind safe colors
    getColorBlindSafeColor: (type, level) => {
      const colorMaps = {
        default: {
          entry: 'from-green-400 to-green-600',
          mid: 'from-blue-400 to-blue-600',
          senior: 'from-purple-400 to-purple-600',
          expert: 'from-orange-400 to-orange-600',
          progression: '#3B82F6',
          fastTrack: '#F59E0B',
          specialization: '#8B5CF6'
        },
        protanopia: {
          entry: 'from-emerald-400 to-emerald-600',
          mid: 'from-cyan-400 to-cyan-600',
          senior: 'from-violet-400 to-violet-600',
          expert: 'from-amber-400 to-amber-600',
          progression: '#06B6D4',
          fastTrack: '#F59E0B',
          specialization: '#8B5CF6'
        },
        deuteranopia: {
          entry: 'from-teal-400 to-teal-600',
          mid: 'from-sky-400 to-sky-600',
          senior: 'from-indigo-400 to-indigo-600',
          expert: 'from-yellow-400 to-yellow-600',
          progression: '#0EA5E9',
          fastTrack: '#F59E0B',
          specialization: '#6366F1'
        },
        tritanopia: {
          entry: 'from-green-400 to-green-600',
          mid: 'from-blue-400 to-blue-600',
          senior: 'from-pink-400 to-pink-600',
          expert: 'from-red-400 to-red-600',
          progression: '#3B82F6',
          fastTrack: '#F59E0B',
          specialization: '#EC4899'
        }
      };

      return colorMaps[colorMode]?.[type] || colorMaps.default[type];
    },
    // Helper function to get pattern for color-blind users
    getPattern: (type) => {
      if (!patterns) return '';
      
      const patternsMap = {
        entry: 'diagonal-lines',
        mid: 'dots',
        senior: 'crosshatch',
        expert: 'waves',
        progression: 'solid',
        fastTrack: 'dashed',
        specialization: 'diagonal-stripes'
      };

      return patternsMap[type] || '';
    }
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};
