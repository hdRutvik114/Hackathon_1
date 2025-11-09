import { motion } from 'framer-motion';
import { useState } from 'react';

const CareerPathGuide = ({ careerName, careerData }) => {
  const [selectedPhase, setSelectedPhase] = useState(0);
  const [hoveredStep, setHoveredStep] = useState(null);

  // Career path data structure
  const getCareerPathData = (career) => {
    const careerPaths = {
      'Software Engineer': {
        title: 'Software Engineering Career Path',
        description: 'Complete roadmap from beginner to senior software engineer',
        phases: [
          {
            title: 'Foundation Phase',
            duration: '6-12 months',
            level: 'Beginner',
            color: 'from-green-400 to-green-600',
            steps: [
              {
                title: 'Learn Programming Fundamentals',
                description: 'Master basic programming concepts and syntax',
                skills: ['Programming Logic', 'Data Types', 'Control Structures'],
                resources: ['FreeCodeCamp', 'Codecademy', 'Khan Academy'],
                duration: '2-3 months',
                priority: 'High'
              },
              {
                title: 'Choose Your First Language',
                description: 'Select and master your primary programming language',
                skills: ['Python/JavaScript/Java', 'IDE Usage', 'Debugging'],
                resources: ['Official Documentation', 'Tutorials', 'Practice Projects'],
                duration: '1-2 months',
                priority: 'High'
              },
              {
                title: 'Version Control & Git',
                description: 'Learn essential development tools and workflows',
                skills: ['Git Commands', 'GitHub/GitLab', 'Branching Strategy'],
                resources: ['Git Tutorial', 'GitHub Learning Lab', 'Atlassian Git Tutorials'],
                duration: '2-4 weeks',
                priority: 'Medium'
              }
            ]
          },
          {
            title: 'Development Phase',
            duration: '12-18 months',
            level: 'Intermediate',
            color: 'from-blue-400 to-blue-600',
            steps: [
              {
                title: 'Web Development Basics',
                description: 'Build your first web applications',
                skills: ['HTML/CSS', 'JavaScript', 'Responsive Design'],
                resources: ['MDN Web Docs', 'W3Schools', 'Frontend Masters'],
                duration: '3-4 months',
                priority: 'High'
              },
              {
                title: 'Backend Development',
                description: 'Learn server-side programming and databases',
                skills: ['Node.js/Python/Java', 'REST APIs', 'Database Design'],
                resources: ['Express.js', 'Django/Flask', 'MongoDB/PostgreSQL'],
                duration: '3-4 months',
                priority: 'High'
              },
              {
                title: 'Framework Mastery',
                description: 'Master popular development frameworks',
                skills: ['React/Vue/Angular', 'Express/Django', 'Testing'],
                resources: ['Official Docs', 'Udemy Courses', 'YouTube Tutorials'],
                duration: '2-3 months',
                priority: 'High'
              }
            ]
          },
          {
            title: 'Specialization Phase',
            duration: '18-24 months',
            level: 'Advanced',
            color: 'from-purple-400 to-purple-600',
            steps: [
              {
                title: 'System Design',
                description: 'Learn to design scalable systems',
                skills: ['Architecture Patterns', 'Microservices', 'Cloud Computing'],
                resources: ['System Design Interview', 'AWS/Azure', 'Docker/Kubernetes'],
                duration: '4-6 months',
                priority: 'High'
              },
              {
                title: 'DevOps & Deployment',
                description: 'Master deployment and infrastructure',
                skills: ['CI/CD', 'Containerization', 'Monitoring'],
                resources: ['Docker', 'Jenkins', 'Kubernetes'],
                duration: '3-4 months',
                priority: 'Medium'
              },
              {
                title: 'Leadership Skills',
                description: 'Develop team leadership and mentoring abilities',
                skills: ['Code Reviews', 'Mentoring', 'Project Management'],
                resources: ['Leadership Books', 'Mentoring Programs', 'Management Courses'],
                duration: '6-12 months',
                priority: 'Medium'
              }
            ]
          },
          {
            title: 'Expert Phase',
            duration: '24+ months',
            level: 'Expert',
            color: 'from-orange-400 to-orange-600',
            steps: [
              {
                title: 'Technical Leadership',
                description: 'Lead technical decisions and architecture',
                skills: ['Technical Strategy', 'Architecture Design', 'Team Building'],
                resources: ['Leadership Programs', 'Conferences', 'Mentoring'],
                duration: 'Ongoing',
                priority: 'High'
              },
              {
                title: 'Innovation & Research',
                description: 'Contribute to cutting-edge technology',
                skills: ['Research', 'Open Source', 'Patents'],
                resources: ['Research Papers', 'GitHub', 'Tech Conferences'],
                duration: 'Ongoing',
                priority: 'Medium'
              }
            ]
          }
        ]
      },
      'Data Scientist': {
        title: 'Data Science Career Path',
        description: 'Complete roadmap from data enthusiast to senior data scientist',
        phases: [
          {
            title: 'Foundation Phase',
            duration: '6-12 months',
            level: 'Beginner',
            color: 'from-green-400 to-green-600',
            steps: [
              {
                title: 'Mathematics & Statistics',
                description: 'Build strong mathematical foundation',
                skills: ['Linear Algebra', 'Statistics', 'Probability'],
                resources: ['Khan Academy', 'Coursera', 'MIT OpenCourseWare'],
                duration: '3-4 months',
                priority: 'High'
              },
              {
                title: 'Programming for Data Science',
                description: 'Learn Python and R for data analysis',
                skills: ['Python', 'R', 'Jupyter Notebooks'],
                resources: ['Python.org', 'R Documentation', 'DataCamp'],
                duration: '2-3 months',
                priority: 'High'
              },
              {
                title: 'Data Manipulation',
                description: 'Master data cleaning and preprocessing',
                skills: ['Pandas', 'NumPy', 'Data Cleaning'],
                resources: ['Pandas Documentation', 'Real Datasets', 'Kaggle'],
                duration: '2-3 months',
                priority: 'High'
              }
            ]
          },
          {
            title: 'Analysis Phase',
            duration: '12-18 months',
            level: 'Intermediate',
            color: 'from-blue-400 to-blue-600',
            steps: [
              {
                title: 'Exploratory Data Analysis',
                description: 'Learn to explore and visualize data',
                skills: ['Matplotlib', 'Seaborn', 'Plotly'],
                resources: ['Seaborn Gallery', 'Plotly Examples', 'Data Visualization Books'],
                duration: '2-3 months',
                priority: 'High'
              },
              {
                title: 'Machine Learning Basics',
                description: 'Introduction to ML algorithms',
                skills: ['Scikit-learn', 'ML Algorithms', 'Model Evaluation'],
                resources: ['Scikit-learn Docs', 'Andrew Ng Course', 'Hands-on ML'],
                duration: '4-6 months',
                priority: 'High'
              },
              {
                title: 'Statistical Modeling',
                description: 'Advanced statistical techniques',
                skills: ['Hypothesis Testing', 'Regression', 'Time Series'],
                resources: ['Statistical Learning', 'R for Data Science', 'Coursera'],
                duration: '3-4 months',
                priority: 'High'
              }
            ]
          },
          {
            title: 'Advanced Phase',
            duration: '18-24 months',
            level: 'Advanced',
            color: 'from-purple-400 to-purple-600',
            steps: [
              {
                title: 'Deep Learning',
                description: 'Neural networks and deep learning',
                skills: ['TensorFlow', 'PyTorch', 'Neural Networks'],
                resources: ['Deep Learning Specialization', 'Fast.ai', 'PyTorch Tutorials'],
                duration: '6-8 months',
                priority: 'High'
              },
              {
                title: 'Big Data Technologies',
                description: 'Handle large-scale data processing',
                skills: ['Spark', 'Hadoop', 'Cloud Platforms'],
                resources: ['Apache Spark', 'AWS', 'Google Cloud'],
                duration: '4-6 months',
                priority: 'Medium'
              },
              {
                title: 'MLOps & Deployment',
                description: 'Deploy and maintain ML models',
                skills: ['MLflow', 'Docker', 'Model Monitoring'],
                resources: ['MLflow Docs', 'Kubeflow', 'AWS SageMaker'],
                duration: '3-4 months',
                priority: 'Medium'
              }
            ]
          },
          {
            title: 'Expert Phase',
            duration: '24+ months',
            level: 'Expert',
            color: 'from-orange-400 to-orange-600',
            steps: [
              {
                title: 'Research & Innovation',
                description: 'Contribute to ML research and innovation',
                skills: ['Research Methods', 'Paper Writing', 'Novel Algorithms'],
                resources: ['ArXiv', 'Research Labs', 'Academic Conferences'],
                duration: 'Ongoing',
                priority: 'High'
              },
              {
                title: 'Technical Leadership',
                description: 'Lead data science teams and strategy',
                skills: ['Team Management', 'Strategy', 'Business Acumen'],
                resources: ['Leadership Courses', 'MBA Programs', 'Industry Experience'],
                duration: 'Ongoing',
                priority: 'High'
              }
            ]
          }
        ]
      }
    };

    return careerPaths[career] || careerPaths['Software Engineer'];
  };

  const pathData = getCareerPathData(careerName);

  return (
    <div className="bg-white rounded-xl shadow-xl p-8 mb-8 border border-gray-100">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-textPrimary mb-2">{pathData.title}</h2>
        <p className="text-textSecondary text-lg">{pathData.description}</p>
      </div>

      {/* Phase Navigation */}
      <div className="flex flex-wrap gap-2 mb-8">
        {pathData.phases.map((phase, index) => (
          <button
            key={index}
            onClick={() => setSelectedPhase(index)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
              selectedPhase === index
                ? `bg-gradient-to-r ${phase.color} text-white shadow-lg`
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {phase.title}
          </button>
        ))}
      </div>

      {/* Selected Phase Details */}
      <motion.div
        key={selectedPhase}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div className={`bg-gradient-to-r ${pathData.phases[selectedPhase].color} rounded-xl p-6 text-white`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold">{pathData.phases[selectedPhase].title}</h3>
            <div className="text-right">
              <div className="text-lg font-semibold">{pathData.phases[selectedPhase].duration}</div>
              <div className="text-sm opacity-90">{pathData.phases[selectedPhase].level}</div>
            </div>
          </div>
          <p className="text-lg opacity-90">
            This phase focuses on building core competencies and practical skills in {careerName.toLowerCase()}.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pathData.phases[selectedPhase].steps.map((step, stepIndex) => (
            <motion.div
              key={stepIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: stepIndex * 0.1 }}
              className={`border-2 rounded-xl p-6 transition-all duration-300 cursor-pointer ${
                hoveredStep === stepIndex
                  ? 'border-blue-400 shadow-xl bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
              }`}
              onMouseEnter={() => setHoveredStep(stepIndex)}
              onMouseLeave={() => setHoveredStep(null)}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-lg font-bold text-textPrimary">{step.title}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  step.priority === 'High' ? 'bg-red-100 text-red-700' :
                  step.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {step.priority} Priority
                </span>
              </div>

              <p className="text-textSecondary mb-4 text-sm">{step.description}</p>

              <div className="space-y-3">
                <div>
                  <h5 className="text-sm font-semibold text-textPrimary mb-2">Skills to Learn:</h5>
                  <div className="flex flex-wrap gap-1">
                    {step.skills.map((skill, skillIndex) => (
                      <span
                        key={skillIndex}
                        className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-sm font-semibold text-textPrimary mb-2">Resources:</h5>
                  <div className="flex flex-wrap gap-1">
                    {step.resources.map((resource, resourceIndex) => (
                      <span
                        key={resourceIndex}
                        className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                      >
                        {resource}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-textSecondary">
                  <span>⏱️ {step.duration}</span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    Step {stepIndex + 1}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Progress Tracking */}
      <div className="mt-8 p-6 bg-gray-50 rounded-xl">
        <h3 className="text-xl font-bold text-textPrimary mb-4">Your Progress</h3>
        <div className="space-y-4">
          {pathData.phases.map((phase, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                index <= selectedPhase ? `bg-gradient-to-r ${phase.color}` : 'bg-gray-300'
              }`}>
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-textPrimary">{phase.title}</span>
                  <span className="text-sm text-textSecondary">{phase.duration}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      index < selectedPhase ? `bg-gradient-to-r ${phase.color}` :
                      index === selectedPhase ? `bg-gradient-to-r ${phase.color} w-1/2` :
                      'bg-gray-300'
                    }`}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CareerPathGuide;

