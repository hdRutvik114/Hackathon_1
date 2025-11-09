import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';

const HomePage = () => {
  const { t } = useTranslation();
  const { getAccessibilityClasses, getBackgroundColor, getTextColor, getGradientColor, getLayoutColor } = useAccessibilityColors();
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className={`relative bg-gradient-to-br ${getGradientColor('primary')} via-${getBackgroundColor('secondary').replace('bg-', '')} to-${getBackgroundColor('info').replace('bg-', '')} py-20`}>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              {t('home.hero.title')}
              <span className={`block text-transparent bg-clip-text bg-gradient-to-r ${getGradientColor('warning')} to-${getBackgroundColor('secondary').replace('bg-', '')}`}>
                {t('home.hero.subtitle')}
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
              {t('home.hero.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/survey"
                className={`inline-flex items-center px-8 py-4 bg-white ${getTextColor('primary')} font-semibold rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg`}
              >
                {t('home.hero.startButton')}
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary transition-all duration-300"
              >
                {t('home.hero.dashboardButton')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`py-20 ${getLayoutColor('card')}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-textPrimary mb-4">
              {t('home.features.title')}
            </h2>
            <p className="text-xl text-textSecondary max-w-3xl mx-auto">
              {t('home.features.subtitle')}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "🎯",
                title: t('home.features.personalized.title'),
                description: t('home.features.personalized.description')
              },
              {
                icon: "🤖",
                title: t('home.features.ai.title'),
                description: t('home.features.ai.description')
              },
              {
                icon: "📊",
                title: t('home.features.realTime.title'),
                description: t('home.features.realTime.description')
              },
              {
                icon: "🎨",
                title: t('home.features.interactive.title'),
                description: t('home.features.interactive.description')
              },
              {
                icon: "🌍",
                title: t('home.features.multilingual.title'),
                description: t('home.features.multilingual.description')
              },
              {
                icon: "📈",
                title: t('home.features.tracking.title'),
                description: t('home.features.tracking.description')
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-textPrimary mb-3">
                  {feature.title}
                </h3>
                <p className="text-textSecondary">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`py-20 ${getLayoutColor('section')}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-textPrimary mb-6">
              {t('home.cta.title')}
            </h2>
            <p className="text-xl text-textSecondary mb-8">
              {t('home.cta.description')}
            </p>
            <Link
              to="/survey"
              className={`inline-flex items-center px-8 py-4 ${getBackgroundColor('primary')} text-white font-semibold rounded-lg hover:${getBackgroundColor('primary', 'dark')} transition-all duration-300 transform hover:scale-105 shadow-lg`}
            >
              {t('home.cta.button')}
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;


