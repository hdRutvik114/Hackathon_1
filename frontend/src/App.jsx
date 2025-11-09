import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LanguageProvider } from './contexts/LanguageContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import { useAccessibilityColors } from './hooks/useAccessibilityColors';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import SurveyPage from './pages/SurveyPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import TestPage from './pages/TestPage';
import AccessibilityTestPage from './pages/AccessibilityTestPage';
import './i18n';

function App() {
  return (
    <AccessibilityProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AccessibilityProvider>
  );
}

function AppContent() {
  const { getLayoutColor } = useAccessibilityColors();
  
  return (
    <Router>
      <div className={`min-h-screen ${getLayoutColor('section')} text-textPrimary`}>
          <Header />
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className={`min-h-screen ${getLayoutColor('section')}`}
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/survey" element={<SurveyPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/test" element={<TestPage />} />
              <Route path="/accessibility-test" element={<AccessibilityTestPage />} />
            </Routes>
          </motion.main>
          <Footer />
        </div>
      </Router>
  );
}

export default App;