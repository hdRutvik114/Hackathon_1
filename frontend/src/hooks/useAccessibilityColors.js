import { useAccessibility } from '../contexts/AccessibilityContext';

export const useAccessibilityColors = () => {
  const { colorMode, highContrast, patterns } = useAccessibility();

  const getColor = (colorType, variant = 'default') => {
    const colorMaps = {
      default: {
        primary: {
          default: 'blue-500',
          dark: 'blue-600',
          light: 'blue-400'
        },
        secondary: {
          default: 'purple-500',
          dark: 'purple-600',
          light: 'purple-400'
        },
        success: {
          default: 'green-500',
          dark: 'green-600',
          light: 'green-400'
        },
        warning: {
          default: 'yellow-500',
          dark: 'yellow-600',
          light: 'yellow-400'
        },
        error: {
          default: 'red-500',
          dark: 'red-600',
          light: 'red-400'
        },
        info: {
          default: 'cyan-500',
          dark: 'cyan-600',
          light: 'cyan-400'
        }
      },
      protanopia: {
        primary: {
          default: 'cyan-500',
          dark: 'cyan-600',
          light: 'cyan-400'
        },
        secondary: {
          default: 'purple-500',
          dark: 'purple-600',
          light: 'purple-400'
        },
        success: {
          default: 'emerald-500',
          dark: 'emerald-600',
          light: 'emerald-400'
        },
        warning: {
          default: 'amber-500',
          dark: 'amber-600',
          light: 'amber-400'
        },
        error: {
          default: 'red-500',
          dark: 'red-600',
          light: 'red-400'
        },
        info: {
          default: 'cyan-500',
          dark: 'cyan-600',
          light: 'cyan-400'
        }
      },
      deuteranopia: {
        primary: {
          default: 'sky-500',
          dark: 'sky-600',
          light: 'sky-400'
        },
        secondary: {
          default: 'indigo-500',
          dark: 'indigo-600',
          light: 'indigo-400'
        },
        success: {
          default: 'teal-500',
          dark: 'teal-600',
          light: 'teal-400'
        },
        warning: {
          default: 'yellow-500',
          dark: 'yellow-600',
          light: 'yellow-400'
        },
        error: {
          default: 'red-500',
          dark: 'red-600',
          light: 'red-400'
        },
        info: {
          default: 'sky-500',
          dark: 'sky-600',
          light: 'sky-400'
        }
      },
      tritanopia: {
        primary: {
          default: 'blue-500',
          dark: 'blue-600',
          light: 'blue-400'
        },
        secondary: {
          default: 'pink-500',
          dark: 'pink-600',
          light: 'pink-400'
        },
        success: {
          default: 'emerald-500',
          dark: 'emerald-600',
          light: 'emerald-400'
        },
        warning: {
          default: 'amber-500',
          dark: 'amber-600',
          light: 'amber-400'
        },
        error: {
          default: 'red-500',
          dark: 'red-600',
          light: 'red-400'
        },
        info: {
          default: 'blue-500',
          dark: 'blue-600',
          light: 'blue-400'
        }
      }
    };

    const mode = colorMode === 'default' ? 'default' : colorMode;
    return colorMaps[mode]?.[colorType]?.[variant] || colorMaps.default[colorType][variant];
  };

  const getTextColor = (colorType, variant = 'default') => {
    return `text-${getColor(colorType, variant)}`;
  };

  const getBackgroundColor = (colorType, variant = 'default') => {
    return `bg-${getColor(colorType, variant)}`;
  };

  const getBorderColor = (colorType, variant = 'default') => {
    return `border-${getColor(colorType, variant)}`;
  };

  const getGradientColor = (colorType, variant = 'default') => {
    const baseColor = getColor(colorType, variant);
    const lightColor = getColor(colorType, 'light');
    return `from-${lightColor} to-${baseColor}`;
  };

  const getPatternClass = (patternType) => {
    if (!patterns) return '';
    
    const patternMap = {
      entry: 'pattern-diagonal-lines',
      mid: 'pattern-dots',
      senior: 'pattern-crosshatch',
      expert: 'pattern-waves',
      specialization: 'pattern-diagonal-stripes'
    };

    return patternMap[patternType] || '';
  };

  const getLayoutColor = (type) => {
    const layoutMap = {
      card: 'bg-[var(--color-card-bg)]',
      cardBorder: 'border-[var(--color-card-border)]',
      section: 'bg-[var(--color-section-bg)]',
      sectionBorder: 'border-[var(--color-section-border)]',
      hover: 'hover:bg-[var(--color-hover-bg)]',
      active: 'bg-[var(--color-active-bg)]',
      shadow: 'shadow-[var(--color-shadow)]',
      shadowHover: 'hover:shadow-[var(--color-shadow-hover)]',
      glass: 'bg-[var(--color-glass-bg)] backdrop-blur-sm border-[var(--color-glass-border)]',
      gradient: 'bg-gradient-to-r from-[var(--color-gradient-start)] to-[var(--color-gradient-end)]',
    };
    return layoutMap[type] || '';
  };

  const getAccessibilityClasses = (baseClasses = '', colorType = 'primary', variant = 'default', patternType = null) => {
    const colorClass = getBackgroundColor(colorType, variant);
    const patternClass = patternType ? getPatternClass(patternType) : '';
    const highContrastClass = highContrast ? 'high-contrast' : '';
    
    return `${baseClasses} ${colorClass} ${patternClass} ${highContrastClass}`.trim();
  };

  return {
    getColor,
    getTextColor,
    getBackgroundColor,
    getBorderColor,
    getGradientColor,
    getPatternClass,
    getLayoutColor,
    getAccessibilityClasses,
    colorMode,
    highContrast,
    patterns
  };
};
