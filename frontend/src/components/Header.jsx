import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import { useAccessibility } from '../contexts/AccessibilityContext';
import LanguageSelector from './LanguageSelector';
import AccessibilityToggle from './AccessibilityToggle';
import TextToSpeech from './TextToSpeech';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [focusedElement, setFocusedElement] = useState(null);
  const location = useLocation();
  const { t } = useTranslation();
  const { getLayoutColor, getAccessibilityClasses } = useAccessibilityColors();
  const { highContrast, largeText } = useAccessibility();
  
  const menuButtonRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const firstMenuItemRef = useRef(null);
  const lastMenuItemRef = useRef(null);

  const navItems = [
    { name: t('navigation.home'), path: '/' },
    { name: t('navigation.survey'), path: '/survey' },
    { name: t('navigation.dashboard'), path: '/dashboard' },
    { name: t('navigation.careers'), path: '/history' },
    { name: t('navigation.test'), path: '/test' },
    { name: 'Accessibility Test', path: '/accessibility-test' },
  ];

  // Keyboard navigation handlers
  const handleKeyDown = (event) => {
    if (!isMenuOpen) return;

    switch (event.key) {
      case 'Escape':
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
        break;
      case 'Tab':
        if (event.shiftKey) {
          if (document.activeElement === firstMenuItemRef.current) {
            event.preventDefault();
            menuButtonRef.current?.focus();
          }
        } else {
          if (document.activeElement === lastMenuItemRef.current) {
            event.preventDefault();
            menuButtonRef.current?.focus();
          }
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (document.activeElement === menuButtonRef.current) {
          firstMenuItemRef.current?.focus();
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (document.activeElement === menuButtonRef.current) {
          lastMenuItemRef.current?.focus();
        }
        break;
    }
  };

  // Focus management
  useEffect(() => {
    if (isMenuOpen) {
      firstMenuItemRef.current?.focus();
    }
  }, [isMenuOpen]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target) && 
          !menuButtonRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Announce menu state changes to screen readers
  useEffect(() => {
    const announcement = isMenuOpen ? 'Navigation menu opened' : 'Navigation menu closed';
    const announcementElement = document.createElement('div');
    announcementElement.setAttribute('aria-live', 'polite');
    announcementElement.setAttribute('aria-atomic', 'true');
    announcementElement.className = 'sr-only';
    announcementElement.textContent = announcement;
    document.body.appendChild(announcementElement);
    
    setTimeout(() => {
      document.body.removeChild(announcementElement);
    }, 1000);
  }, [isMenuOpen]);

  return (
    <>
      {/* Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        onClick={(e) => {
          e.preventDefault();
          const mainContent = document.getElementById('main-content');
          if (mainContent) {
            mainContent.focus();
            mainContent.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      >
        Skip to main content
      </a>

      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`sticky top-0 z-50 ${getAccessibilityClasses(
          'bg-white shadow-lg border-b border-gray-200',
          'primary',
          'default'
        )} ${highContrast ? 'border-2 border-black' : ''} ${largeText ? 'text-lg' : ''}`}
        role="banner"
        aria-label="Main navigation"
      >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className={`flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md p-1 ${largeText ? 'text-2xl' : 'text-xl'} font-bold`}
            aria-label={`${t('home.title')} - Go to homepage`}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg" aria-hidden="true">DS</span>
            </div>
            <span className={`${largeText ? 'text-2xl' : 'text-xl'} font-bold text-textPrimary`}>
              {t('home.title')}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav 
            className="hidden md:flex space-x-8" 
            role="navigation" 
            aria-label="Main navigation"
          >
            {navItems.map((item, index) => (
              <Link
                key={item.name}
                to={item.path}
                className={`px-3 py-2 rounded-md ${largeText ? 'text-base' : 'text-sm'} font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  location.pathname === item.path
                    ? 'text-primary bg-primary/10'
                    : 'text-textSecondary hover:text-primary hover:bg-gray-100'
                }`}
                aria-current={location.pathname === item.path ? 'page' : undefined}
                tabIndex={0}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Language Selector & Accessibility Toggle */}
          <div className="hidden md:flex items-center space-x-4" role="toolbar" aria-label="User preferences">
            <LanguageSelector />
            <AccessibilityToggle />
            <TextToSpeech />
            <button 
              className="p-2 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            ref={menuButtonRef}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            onKeyDown={handleKeyDown}
            className="md:hidden p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-haspopup="true"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              ref={mobileMenuRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-gray-200"
              id="mobile-menu"
              role="navigation"
              aria-label="Mobile navigation"
            >
              <div className="px-2 pt-2 pb-3 space-y-1">
                {navItems.map((item, index) => (
                  <Link
                    key={item.name}
                    ref={index === 0 ? firstMenuItemRef : index === navItems.length - 1 ? lastMenuItemRef : null}
                    to={item.path}
                    className={`block px-3 py-2 rounded-md ${largeText ? 'text-lg' : 'text-base'} font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors ${
                      location.pathname === item.path
                        ? 'text-primary bg-primary/10'
                        : 'text-textSecondary hover:text-primary hover:bg-gray-100'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setIsMenuOpen(false);
                      }
                    }}
                    aria-current={location.pathname === item.path ? 'page' : undefined}
                    tabIndex={0}
                  >
                    {item.name}
                  </Link>
                ))}
                
                {/* Mobile Language Selector & Accessibility Toggle */}
                <div className="pt-4 border-t border-gray-200 mt-4" role="toolbar" aria-label="Mobile user preferences">
                  <div className="px-3 py-2 space-y-3">
                    <LanguageSelector />
                    <AccessibilityToggle />
                    <TextToSpeech />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
    </>
  );
};

export default Header;


