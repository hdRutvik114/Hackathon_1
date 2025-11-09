import { motion } from 'framer-motion';
import { useState } from 'react';
import { useAccessibilityColors } from '../../hooks/useAccessibilityColors';

const SkillProgressionTracker = ({ careerName, userSkills = [] }) => {
  const { getAccessibilityClasses, getBackgroundColor, getTextColor, getGradientColor } = useAccessibilityColors();
  const [selectedSkill, setSelectedSkill] = useState(null);

  // Skill progression data
  const getSkillProgressionData = (career) => {
    const skillData = {
      'Software Engineer': {
        title: 'Software Engineering Skills Progression',
        skills: [
          {
            name: 'Programming Languages',
            category: 'Core',
            levels: [
              {
                level: 'Beginner',
                description: 'Basic syntax and simple programs',
                skills: ['Variables', 'Loops', 'Functions', 'Basic Data Structures'],
                projects: ['Calculator App', 'Simple Games', 'Basic CRUD Operations'],
                duration: '2-3 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Object-oriented programming and frameworks',
                skills: ['OOP Concepts', 'Design Patterns', 'API Development', 'Testing'],
                projects: ['Web Applications', 'REST APIs', 'Database Integration'],
                duration: '3-6 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Advanced concepts and optimization',
                skills: ['Memory Management', 'Performance Optimization', 'Concurrency', 'Security'],
                projects: ['Scalable Systems', 'Microservices', 'Performance Critical Apps'],
                duration: '6-12 months',
                color: 'from-purple-400 to-purple-600'
              },
              {
                level: 'Expert',
                description: 'Mastery and innovation',
                skills: ['Language Design', 'Compiler Theory', 'Advanced Algorithms', 'Research'],
                projects: ['Open Source Contributions', 'Language Extensions', 'Research Papers'],
                duration: '1-2 years',
                color: 'from-orange-400 to-orange-600'
              }
            ]
          },
          {
            name: 'Web Development',
            category: 'Frontend',
            levels: [
              {
                level: 'Beginner',
                description: 'HTML, CSS, and basic JavaScript',
                skills: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'Responsive Design'],
                projects: ['Static Websites', 'Landing Pages', 'Portfolio Sites'],
                duration: '2-4 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Frameworks and modern tools',
                skills: ['React/Vue/Angular', 'State Management', 'Build Tools', 'Testing'],
                projects: ['SPAs', 'Component Libraries', 'E-commerce Sites'],
                duration: '4-8 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Performance and architecture',
                skills: ['Performance Optimization', 'SSR/SSG', 'PWA', 'Advanced Patterns'],
                projects: ['High-Performance Apps', 'Progressive Web Apps', 'Complex UIs'],
                duration: '6-12 months',
                color: 'from-purple-400 to-purple-600'
              }
            ]
          },
          {
            name: 'Backend Development',
            category: 'Backend',
            levels: [
              {
                level: 'Beginner',
                description: 'Server-side programming basics',
                skills: ['Node.js/Python/Java', 'REST APIs', 'Database Basics', 'Authentication'],
                projects: ['Simple APIs', 'CRUD Applications', 'User Management'],
                duration: '3-6 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Advanced backend concepts',
                skills: ['Microservices', 'Caching', 'Message Queues', 'Security'],
                projects: ['Microservice Architecture', 'Real-time Applications', 'Secure APIs'],
                duration: '6-12 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Scalability and architecture',
                skills: ['Distributed Systems', 'Load Balancing', 'Monitoring', 'DevOps'],
                projects: ['Scalable Systems', 'High-Availability Apps', 'Cloud Deployments'],
                duration: '1-2 years',
                color: 'from-purple-400 to-purple-600'
              }
            ]
          },
          {
            name: 'System Design',
            category: 'Architecture',
            levels: [
              {
                level: 'Beginner',
                description: 'Basic system design concepts',
                skills: ['Load Balancing', 'Caching', 'Database Design', 'API Design'],
                projects: ['URL Shortener', 'Chat System', 'File Storage'],
                duration: '3-6 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Distributed systems and scalability',
                skills: ['Microservices', 'Message Queues', 'CDN', 'Database Sharding'],
                projects: ['Social Media Platform', 'E-commerce System', 'Video Streaming'],
                duration: '6-12 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Large-scale system architecture',
                skills: ['Event Sourcing', 'CQRS', 'Distributed Caching', 'Fault Tolerance'],
                projects: ['Global Scale Systems', 'Real-time Analytics', 'Complex Workflows'],
                duration: '1-2 years',
                color: 'from-purple-400 to-purple-600'
              }
            ]
          }
        ]
      },
      'Data Scientist': {
        title: 'Data Science Skills Progression',
        skills: [
          {
            name: 'Programming & Tools',
            category: 'Core',
            levels: [
              {
                level: 'Beginner',
                description: 'Basic Python and data manipulation',
                skills: ['Python Basics', 'Pandas', 'NumPy', 'Jupyter Notebooks'],
                projects: ['Data Cleaning', 'Basic Analysis', 'Simple Visualizations'],
                duration: '2-3 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Advanced data processing and visualization',
                skills: ['Matplotlib', 'Seaborn', 'Plotly', 'SQL'],
                projects: ['Interactive Dashboards', 'Complex Visualizations', 'Database Queries'],
                duration: '3-6 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Big data and cloud platforms',
                skills: ['Spark', 'Hadoop', 'AWS/GCP', 'Docker'],
                projects: ['Big Data Pipelines', 'Cloud Deployments', 'Scalable Processing'],
                duration: '6-12 months',
                color: 'from-purple-400 to-purple-600'
              }
            ]
          },
          {
            name: 'Machine Learning',
            category: 'ML',
            levels: [
              {
                level: 'Beginner',
                description: 'Basic ML algorithms and concepts',
                skills: ['Scikit-learn', 'Linear Regression', 'Classification', 'Model Evaluation'],
                projects: ['Predictive Models', 'Classification Tasks', 'Regression Analysis'],
                duration: '3-6 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Advanced ML and ensemble methods',
                skills: ['Random Forest', 'XGBoost', 'Feature Engineering', 'Cross-validation'],
                projects: ['Ensemble Models', 'Feature Selection', 'Model Optimization'],
                duration: '4-8 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Deep learning and neural networks',
                skills: ['TensorFlow', 'PyTorch', 'Neural Networks', 'Computer Vision'],
                projects: ['Deep Learning Models', 'Image Classification', 'NLP Applications'],
                duration: '6-12 months',
                color: 'from-purple-400 to-purple-600'
              }
            ]
          },
          {
            name: 'Statistics & Mathematics',
            category: 'Math',
            levels: [
              {
                level: 'Beginner',
                description: 'Basic statistics and probability',
                skills: ['Descriptive Statistics', 'Probability', 'Hypothesis Testing', 'A/B Testing'],
                projects: ['Statistical Analysis', 'A/B Test Design', 'Data Validation'],
                duration: '2-4 months',
                color: 'from-green-400 to-green-600'
              },
              {
                level: 'Intermediate',
                description: 'Advanced statistical methods',
                skills: ['Bayesian Statistics', 'Time Series', 'Regression Analysis', 'Experimental Design'],
                projects: ['Time Series Forecasting', 'Bayesian Models', 'Experimental Studies'],
                duration: '4-8 months',
                color: 'from-blue-400 to-blue-600'
              },
              {
                level: 'Advanced',
                description: 'Mathematical foundations and research',
                skills: ['Linear Algebra', 'Calculus', 'Optimization', 'Research Methods'],
                projects: ['Mathematical Models', 'Research Papers', 'Algorithm Development'],
                duration: '1-2 years',
                color: 'from-purple-400 to-purple-600'
              }
            ]
          }
        ]
      }
    };

    return skillData[career] || skillData['Software Engineer'];
  };

  const skillData = getSkillProgressionData(careerName);

  const getProgressPercentage = (skillName) => {
    // This would typically come from user data or API
    const userSkill = userSkills.find(skill => skill.name === skillName);
    return userSkill ? userSkill.progress : 0;
  };

  return (
    <div className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-100">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-textPrimary mb-2">{skillData.title}</h2>
        <p className="text-textSecondary text-lg">Track your skill development and plan your learning journey</p>
      </div>

      <div className="space-y-8">
        {skillData.skills.map((skill, skillIndex) => (
          <motion.div
            key={skillIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: skillIndex * 0.1 }}
            className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-textPrimary">{skill.name}</h3>
                <span className="text-sm text-textSecondary bg-gray-100 px-2 py-1 rounded-full">
                  {skill.category}
                </span>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${getTextColor('primary')}`}>
                  {getProgressPercentage(skill.name)}%
                </div>
                <div className="text-sm text-textSecondary">Progress</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
              <motion.div
                className="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${getProgressPercentage(skill.name)}%` }}
                transition={{ duration: 1, delay: skillIndex * 0.1 }}
              ></motion.div>
            </div>

            {/* Skill Levels */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {skill.levels.map((level, levelIndex) => (
                <motion.div
                  key={levelIndex}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (skillIndex * 0.1) + (levelIndex * 0.05) }}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-300 ${
                    selectedSkill?.name === skill.name && selectedSkill?.level === levelIndex
                      ? 'border-blue-400 shadow-lg bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                  }`}
                  onClick={() => setSelectedSkill(
                    selectedSkill?.name === skill.name && selectedSkill?.level === levelIndex
                      ? null
                      : { name: skill.name, level: levelIndex, ...level }
                  )}
                >
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${level.color} flex items-center justify-center text-white font-bold text-sm mb-3`}>
                    {levelIndex + 1}
                  </div>
                  
                  <h4 className="font-bold text-textPrimary mb-2">{level.level}</h4>
                  <p className="text-sm text-textSecondary mb-3">{level.description}</p>
                  
                  <div className="space-y-2">
                    <div className="text-xs text-textSecondary">
                      <strong>Duration:</strong> {level.duration}
                    </div>
                    <div className="text-xs text-textSecondary">
                      <strong>Skills:</strong> {level.skills.length} items
                    </div>
                    <div className="text-xs text-textSecondary">
                      <strong>Projects:</strong> {level.projects.length} items
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Selected Skill Details */}
      {selectedSkill && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold text-textPrimary">
              {selectedSkill.name} - {selectedSkill.level}
            </h3>
            <button
              onClick={() => setSelectedSkill(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <p className="text-textSecondary mb-6">{selectedSkill.description}</p>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold text-textPrimary mb-3">Skills to Master</h4>
              <div className="space-y-2">
                {selectedSkill.skills.map((skill, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className={`w-2 h-2 ${getBackgroundColor('primary')} rounded-full`}></div>
                    <span className="text-sm text-textSecondary">{skill}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-textPrimary mb-3">Recommended Projects</h4>
              <div className="space-y-2">
                {selectedSkill.projects.map((project, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className={`w-2 h-2 ${getBackgroundColor('success')} rounded-full`}></div>
                    <span className="text-sm text-textSecondary">{project}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-white rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-textPrimary">Estimated Duration</h4>
                <p className="text-textSecondary">{selectedSkill.duration}</p>
              </div>
              <div className="text-right">
                <h4 className="font-semibold text-textPrimary">Priority Level</h4>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  selectedSkill.level === 'Beginner' ? 'bg-green-100 text-green-700' :
                  selectedSkill.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {selectedSkill.level}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Learning Recommendations */}
      <div className="mt-8 p-6 bg-gray-50 rounded-xl">
        <h3 className="text-xl font-bold text-textPrimary mb-4">Learning Recommendations</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-lg">
            <h4 className="font-semibold text-textPrimary mb-2">Next Steps</h4>
            <p className="text-sm text-textSecondary">Focus on the skills with the lowest progress percentage</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <h4 className="font-semibold text-textPrimary mb-2">Practice Projects</h4>
            <p className="text-sm text-textSecondary">Build projects to reinforce your learning</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <h4 className="font-semibold text-textPrimary mb-2">Community</h4>
            <p className="text-sm text-textSecondary">Join communities and seek mentorship</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillProgressionTracker;

