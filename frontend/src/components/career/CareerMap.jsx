import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { useAccessibilityColors } from '../../hooks/useAccessibilityColors';

const CareerMap = ({ careers = [] }) => {
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [animationPhase, setAnimationPhase] = useState(0);
  const [showPath, setShowPath] = useState(false);
  const [userProgress, setUserProgress] = useState(0);
  
  // Accessibility context
  const { 
    colorMode, 
    highContrast, 
    largeText, 
    patterns, 
    getColorBlindSafeColor, 
    getPattern 
  } = useAccessibility();
  
  // Accessibility colors hook
  const { getAccessibilityClasses, getBackgroundColor, getTextColor, getGradientColor, getLayoutColor } = useAccessibilityColors();

  // Enhanced career map data structure with dynamic content
  const getCareerMapData = (career) => {
    const careerMaps = {
      'Software Engineer': {
        title: 'Software Engineering Career Map',
        description: 'Interactive career progression and skill development roadmap',
        color: 'blue',
        icon: '💻',
        nodes: [
          {
            id: 'entry',
            title: 'Entry Level',
            position: { x: 50, y: 20 },
            type: 'entry',
            roles: ['Junior Developer', 'Intern', 'Trainee'],
            skills: ['Basic Programming', 'Version Control', 'Problem Solving'],
            salary: { min: 300000, max: 600000 },
            experience: '0-2 years',
            demand: 85,
            growth: 25,
            requirements: ['Computer Science Degree', 'Portfolio Projects', 'Basic Coding Skills'],
            challenges: ['Competition', 'Imposter Syndrome', 'Learning Curve'],
            opportunities: ['Remote Work', 'Startup Culture', 'Continuous Learning']
          },
          {
            id: 'mid',
            title: 'Mid Level',
            position: { x: 20, y: 50 },
            type: 'mid',
            roles: ['Software Developer', 'Full Stack Developer', 'Backend Developer'],
            skills: ['Framework Mastery', 'Database Design', 'API Development'],
            salary: { min: 600000, max: 1200000 },
            experience: '2-5 years',
            demand: 90,
            growth: 30,
            requirements: ['Proven Experience', 'Framework Expertise', 'Team Collaboration'],
            challenges: ['Technical Debt', 'Scope Creep', 'Balancing Speed vs Quality'],
            opportunities: ['Mentoring', 'Technical Leadership', 'Specialization']
          },
          {
            id: 'senior',
            title: 'Senior Level',
            position: { x: 80, y: 50 },
            type: 'senior',
            roles: ['Senior Developer', 'Tech Lead', 'Architect'],
            skills: ['System Design', 'Team Leadership', 'Code Reviews'],
            salary: { min: 1200000, max: 2500000 },
            experience: '5-8 years',
            demand: 95,
            growth: 20,
            requirements: ['Leadership Skills', 'System Design', 'Mentoring Experience'],
            challenges: ['Team Management', 'Technical Decisions', 'Balancing Priorities'],
            opportunities: ['Technical Strategy', 'Team Building', 'Innovation']
          },
          {
            id: 'expert',
            title: 'Expert Level',
            position: { x: 50, y: 80 },
            type: 'expert',
            roles: ['Principal Engineer', 'CTO', 'Technical Director'],
            skills: ['Strategic Planning', 'Innovation', 'Mentoring'],
            salary: { min: 2500000, max: 5000000 },
            experience: '8+ years',
            demand: 98,
            growth: 15,
            requirements: ['Strategic Thinking', 'Industry Knowledge', 'Leadership'],
            challenges: ['Strategic Decisions', 'Organizational Politics', 'Innovation Pressure'],
            opportunities: ['Industry Recognition', 'Board Positions', 'Consulting']
          }
        ],
        connections: [
          { from: 'entry', to: 'mid', type: 'progression', duration: '2-3 years' },
          { from: 'mid', to: 'senior', type: 'progression', duration: '3-4 years' },
          { from: 'senior', to: 'expert', type: 'progression', duration: '4-5 years' },
          { from: 'mid', to: 'expert', type: 'fast-track', duration: '2-3 years' }
        ],
        specializations: [
          {
            title: 'Frontend Specialist',
            from: 'mid',
            skills: ['React/Vue/Angular', 'UI/UX', 'Performance Optimization'],
            roles: ['Frontend Lead', 'UI Developer'],
            salary: { min: 800000, max: 1800000 },
            demand: 88
          },
          {
            title: 'Backend Specialist',
            from: 'mid',
            skills: ['Microservices', 'Cloud Architecture', 'DevOps'],
            roles: ['Backend Lead', 'DevOps Engineer'],
            salary: { min: 900000, max: 2000000 },
            demand: 92
          },
          {
            title: 'Full Stack Lead',
            from: 'senior',
            skills: ['End-to-End Development', 'Team Management', 'Project Planning'],
            roles: ['Full Stack Lead', 'Technical Manager'],
            salary: { min: 1500000, max: 3000000 },
            demand: 85
          }
        ],
        marketTrends: {
          growth: 25,
          remoteWork: 85,
          startupOpportunities: 90,
          enterpriseDemand: 80
        }
      },
      'Data Scientist': {
        title: 'Data Science Career Map',
        description: 'Interactive data science career progression and specialization paths',
        color: 'purple',
        icon: '📊',
        nodes: [
          {
            id: 'entry',
            title: 'Entry Level',
            position: { x: 50, y: 20 },
            type: 'entry',
            roles: ['Data Analyst', 'Junior Data Scientist', 'Research Assistant'],
            skills: ['Python/R', 'Statistics', 'Data Visualization'],
            salary: { min: 400000, max: 800000 },
            experience: '0-2 years',
            demand: 88,
            growth: 35,
            requirements: ['Statistics/Math Background', 'Programming Skills', 'Domain Knowledge'],
            challenges: ['Data Quality', 'Business Understanding', 'Technical Skills'],
            opportunities: ['Research', 'Industry Applications', 'Continuous Learning']
          },
          {
            id: 'mid',
            title: 'Mid Level',
            position: { x: 20, y: 50 },
            type: 'mid',
            roles: ['Data Scientist', 'ML Engineer', 'Analytics Manager'],
            skills: ['Machine Learning', 'Deep Learning', 'Big Data'],
            salary: { min: 800000, max: 1500000 },
            experience: '2-5 years',
            demand: 92,
            growth: 40,
            requirements: ['ML Expertise', 'Business Acumen', 'Communication Skills'],
            challenges: ['Model Interpretability', 'Data Privacy', 'Stakeholder Management'],
            opportunities: ['Product Development', 'Research', 'Consulting']
          },
          {
            id: 'senior',
            title: 'Senior Level',
            position: { x: 80, y: 50 },
            type: 'senior',
            roles: ['Senior Data Scientist', 'ML Lead', 'Data Science Manager'],
            skills: ['Advanced ML', 'MLOps', 'Team Leadership'],
            salary: { min: 1500000, max: 3000000 },
            experience: '5-8 years',
            demand: 95,
            growth: 30,
            requirements: ['Leadership', 'Strategic Thinking', 'Technical Depth'],
            challenges: ['Team Building', 'Technical Strategy', 'Business Alignment'],
            opportunities: ['Technical Leadership', 'Innovation', 'Mentoring']
          },
          {
            id: 'expert',
            title: 'Expert Level',
            position: { x: 50, y: 80 },
            type: 'expert',
            roles: ['Principal Data Scientist', 'Chief Data Officer', 'AI Director'],
            skills: ['AI Strategy', 'Research', 'Business Strategy'],
            salary: { min: 3000000, max: 6000000 },
            experience: '8+ years',
            demand: 98,
            growth: 25,
            requirements: ['Industry Expertise', 'Strategic Vision', 'Leadership'],
            challenges: ['AI Ethics', 'Organizational Change', 'Innovation Pressure'],
            opportunities: ['Industry Recognition', 'Board Positions', 'Research']
          }
        ],
        connections: [
          { from: 'entry', to: 'mid', type: 'progression', duration: '2-3 years' },
          { from: 'mid', to: 'senior', type: 'progression', duration: '3-4 years' },
          { from: 'senior', to: 'expert', type: 'progression', duration: '4-5 years' },
          { from: 'mid', to: 'expert', type: 'fast-track', duration: '2-3 years' }
        ],
        specializations: [
          {
            title: 'ML Engineer',
            from: 'mid',
            skills: ['MLOps', 'Model Deployment', 'Infrastructure'],
            roles: ['ML Engineer', 'MLOps Engineer'],
            salary: { min: 1000000, max: 2000000 },
            demand: 90
          },
          {
            title: 'Research Scientist',
            from: 'senior',
            skills: ['Research', 'Publications', 'Novel Algorithms'],
            roles: ['Research Scientist', 'AI Researcher'],
            salary: { min: 1800000, max: 3500000 },
            demand: 85
          },
          {
            title: 'Data Engineering Lead',
            from: 'mid',
            skills: ['Big Data', 'Data Pipelines', 'Infrastructure'],
            roles: ['Data Engineer', 'Data Engineering Lead'],
            salary: { min: 1200000, max: 2500000 },
            demand: 88
          }
        ],
        marketTrends: {
          growth: 35,
          remoteWork: 80,
          startupOpportunities: 85,
          enterpriseDemand: 90
        }
      },
      'Product Manager': {
        title: 'Product Management Career Map',
        description: 'Strategic product development and leadership progression',
        color: 'indigo',
        icon: '📋',
        nodes: [
          {
            id: 'entry',
            title: 'Entry Level',
            position: { x: 50, y: 20 },
            type: 'entry',
            roles: ['Associate PM', 'Junior PM', 'Product Analyst'],
            skills: ['Requirements Gathering', 'Data Analysis', 'Stakeholder Communication'],
            salary: { min: 500000, max: 800000 },
            experience: '0-2 years',
            demand: 82,
            growth: 28,
            requirements: ['Business/Technical Background', 'Analytical Skills', 'Communication'],
            challenges: ['Cross-functional Coordination', 'Prioritization', 'Technical Understanding'],
            opportunities: ['Product Strategy', 'User Research', 'Market Analysis']
          },
          {
            id: 'mid',
            title: 'Mid Level',
            position: { x: 20, y: 50 },
            type: 'mid',
            roles: ['Product Manager', 'Senior PM', 'Product Owner'],
            skills: ['Product Strategy', 'Roadmap Planning', 'Team Leadership'],
            salary: { min: 800000, max: 1500000 },
            experience: '2-5 years',
            demand: 88,
            growth: 32,
            requirements: ['Product Experience', 'Leadership Skills', 'Market Knowledge'],
            challenges: ['Resource Allocation', 'Timeline Management', 'Stakeholder Alignment'],
            opportunities: ['Product Innovation', 'Team Building', 'Strategic Planning']
          },
          {
            id: 'senior',
            title: 'Senior Level',
            position: { x: 80, y: 50 },
            type: 'senior',
            roles: ['Senior PM', 'Principal PM', 'Product Director'],
            skills: ['Strategic Vision', 'Portfolio Management', 'Executive Communication'],
            salary: { min: 1500000, max: 3000000 },
            experience: '5-8 years',
            demand: 92,
            growth: 25,
            requirements: ['Strategic Thinking', 'Executive Presence', 'Portfolio Experience'],
            challenges: ['Organizational Politics', 'Resource Constraints', 'Market Changes'],
            opportunities: ['Executive Roles', 'Consulting', 'Board Positions']
          },
          {
            id: 'expert',
            title: 'Expert Level',
            position: { x: 50, y: 80 },
            type: 'expert',
            roles: ['VP Product', 'CPO', 'Product Strategy Director'],
            skills: ['Business Strategy', 'Organizational Design', 'Market Leadership'],
            salary: { min: 3000000, max: 6000000 },
            experience: '8+ years',
            demand: 95,
            growth: 20,
            requirements: ['C-Level Experience', 'Industry Expertise', 'Strategic Vision'],
            challenges: ['Market Disruption', 'Organizational Change', 'Competitive Pressure'],
            opportunities: ['C-Suite Roles', 'Advisory Positions', 'Industry Leadership']
          }
        ],
        connections: [
          { from: 'entry', to: 'mid', type: 'progression', duration: '2-3 years' },
          { from: 'mid', to: 'senior', type: 'progression', duration: '3-4 years' },
          { from: 'senior', to: 'expert', type: 'progression', duration: '4-5 years' },
          { from: 'mid', to: 'expert', type: 'fast-track', duration: '2-3 years' }
        ],
        specializations: [
          {
            title: 'Technical PM',
            from: 'mid',
            skills: ['Technical Architecture', 'API Design', 'Developer Relations'],
            roles: ['Technical PM', 'Platform PM'],
            salary: { min: 1000000, max: 2200000 },
            demand: 90
          },
          {
            title: 'Growth PM',
            from: 'mid',
            skills: ['Growth Hacking', 'Analytics', 'User Acquisition'],
            roles: ['Growth PM', 'Growth Manager'],
            salary: { min: 900000, max: 2000000 },
            demand: 85
          },
          {
            title: 'Product Marketing',
            from: 'senior',
            skills: ['Go-to-Market', 'Brand Strategy', 'Customer Insights'],
            roles: ['Product Marketing Manager', 'Product Marketing Director'],
            salary: { min: 1200000, max: 2500000 },
            demand: 88
          }
        ],
        marketTrends: {
          growth: 28,
          remoteWork: 75,
          startupOpportunities: 95,
          enterpriseDemand: 85
        }
      },
      'UX Designer': {
        title: 'UX Design Career Map',
        description: 'User experience design and research career progression',
        color: 'pink',
        icon: '🎨',
        nodes: [
          {
            id: 'entry',
            title: 'Entry Level',
            position: { x: 50, y: 20 },
            type: 'entry',
            roles: ['Junior UX Designer', 'UX Intern', 'UI Designer'],
            skills: ['Wireframing', 'Prototyping', 'User Research'],
            salary: { min: 400000, max: 700000 },
            experience: '0-2 years',
            demand: 85,
            growth: 30,
            requirements: ['Design Portfolio', 'Design Tools', 'User Empathy'],
            challenges: ['Design Process', 'Stakeholder Buy-in', 'Technical Constraints'],
            opportunities: ['Design Systems', 'User Research', 'Creative Expression']
          },
          {
            id: 'mid',
            title: 'Mid Level',
            position: { x: 20, y: 50 },
            type: 'mid',
            roles: ['UX Designer', 'Senior UX Designer', 'Product Designer'],
            skills: ['Design Strategy', 'User Testing', 'Cross-functional Collaboration'],
            salary: { min: 700000, max: 1200000 },
            experience: '2-5 years',
            demand: 90,
            growth: 35,
            requirements: ['Design Leadership', 'Research Skills', 'Business Acumen'],
            challenges: ['Design vs Business', 'User vs Stakeholder Needs', 'Design Consistency'],
            opportunities: ['Design Leadership', 'Mentoring', 'Design Innovation']
          },
          {
            id: 'senior',
            title: 'Senior Level',
            position: { x: 80, y: 50 },
            type: 'senior',
            roles: ['Senior UX Designer', 'Lead Designer', 'UX Manager'],
            skills: ['Design Systems', 'Team Leadership', 'Strategic Design'],
            salary: { min: 1200000, max: 2000000 },
            experience: '5-8 years',
            demand: 92,
            growth: 28,
            requirements: ['Team Management', 'Design Strategy', 'Business Impact'],
            challenges: ['Team Building', 'Design Quality', 'Resource Management'],
            opportunities: ['Design Strategy', 'Team Leadership', 'Industry Recognition']
          },
          {
            id: 'expert',
            title: 'Expert Level',
            position: { x: 50, y: 80 },
            type: 'expert',
            roles: ['Principal Designer', 'Head of Design', 'Design Director'],
            skills: ['Design Vision', 'Organizational Design', 'Industry Leadership'],
            salary: { min: 2000000, max: 4000000 },
            experience: '8+ years',
            demand: 95,
            growth: 22,
            requirements: ['Design Vision', 'Organizational Skills', 'Industry Knowledge'],
            challenges: ['Design Culture', 'Innovation Pressure', 'Market Changes'],
            opportunities: ['Design Leadership', 'Industry Recognition', 'Consulting']
          }
        ],
        connections: [
          { from: 'entry', to: 'mid', type: 'progression', duration: '2-3 years' },
          { from: 'mid', to: 'senior', type: 'progression', duration: '3-4 years' },
          { from: 'senior', to: 'expert', type: 'progression', duration: '4-5 years' },
          { from: 'mid', to: 'expert', type: 'fast-track', duration: '2-3 years' }
        ],
        specializations: [
          {
            title: 'UX Researcher',
            from: 'mid',
            skills: ['User Research', 'Data Analysis', 'Research Methods'],
            roles: ['UX Researcher', 'Senior UX Researcher'],
            salary: { min: 800000, max: 1800000 },
            demand: 88
          },
          {
            title: 'Design Systems',
            from: 'senior',
            skills: ['Design Systems', 'Component Libraries', 'Design Standards'],
            roles: ['Design Systems Lead', 'Design Systems Manager'],
            salary: { min: 1000000, max: 2200000 },
            demand: 85
          },
          {
            title: 'Service Design',
            from: 'senior',
            skills: ['Service Design', 'Journey Mapping', 'Process Design'],
            roles: ['Service Designer', 'Service Design Lead'],
            salary: { min: 1100000, max: 2400000 },
            demand: 82
          }
        ],
        marketTrends: {
          growth: 30,
          remoteWork: 90,
          startupOpportunities: 85,
          enterpriseDemand: 88
        }
      }
    };

    return careerMaps[career] || careerMaps['Software Engineer'];
  };

  // Auto-select first career if none selected
  useEffect(() => {
    if (careers.length > 0 && !selectedCareer) {
      setSelectedCareer(careers[0].career_name);
    }
  }, [careers, selectedCareer]);

  const mapData = getCareerMapData(selectedCareer);

  // Animation phases
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimationPhase(1);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (animationPhase === 1) {
      const timer = setTimeout(() => {
        setAnimationPhase(2);
        setShowPath(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [animationPhase]);

  const getNodeColor = (type) => {
    // Use accessibility context for color-blind safe colors
    const baseColor = getColorBlindSafeColor(type, 'node');
    const pattern = getPattern(type);
    
    return `${baseColor} ${pattern}`;
  };

  const getConnectionColor = (type) => {
    // Use accessibility context for color-blind safe colors
    return getColorBlindSafeColor(type === 'fast-track' ? 'fastTrack' : 'progression', 'connection');
  };

  return (
    <div className={`${getLayoutColor('card')} rounded-xl ${getLayoutColor('shadowHover')} p-8 mb-8 ${getLayoutColor('cardBorder')} ${highContrast ? 'bg-black border-white' : ''}`}>
      {/* Career Selection */}
      {careers.length > 1 && (
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-textPrimary mb-4">Career Progression Maps</h2>
          <div className="flex flex-wrap gap-4">
            {careers.map((career) => {
              const careerData = getCareerMapData(career.career_name);
              return (
                <motion.button
                  key={career.career_name}
                  onClick={() => setSelectedCareer(career.career_name)}
                  className={`px-6 py-3 rounded-xl transition-all duration-200 flex items-center space-x-3 ${
                    selectedCareer === career.career_name
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="text-2xl">{careerData.icon}</span>
                  <div className="text-left">
                    <div className="font-semibold">{career.career_name}</div>
                    <div className="text-sm opacity-80">{career.match_percent}% match</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Career Map Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <span className="text-4xl">{mapData.icon}</span>
          <div>
            <h2 className="text-3xl font-bold text-textPrimary">{mapData.title}</h2>
            <p className="text-textSecondary text-lg">{mapData.description}</p>
          </div>
        </div>

        {/* Market Trends */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-xl">
            <div className={`text-2xl font-bold ${getTextColor('success')}`}>{mapData.marketTrends.growth}%</div>
            <div className={`text-sm ${getTextColor('success', 'dark')}`}>Growth Rate</div>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-xl">
            <div className={`text-2xl font-bold ${getTextColor('primary')}`}>{mapData.marketTrends.remoteWork}%</div>
            <div className={`text-sm ${getTextColor('primary', 'dark')}`}>Remote Work</div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-xl">
            <div className="text-2xl font-bold text-purple-600">{mapData.marketTrends.startupOpportunities}%</div>
            <div className="text-sm text-purple-700">Startup Opportunities</div>
          </div>
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-xl">
            <div className="text-2xl font-bold text-orange-600">{mapData.marketTrends.enterpriseDemand}%</div>
            <div className="text-sm text-orange-700">Enterprise Demand</div>
          </div>
        </div>
      </div>

      {/* Interactive Career Map */}
      <div className="relative bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-8 min-h-[700px] overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-10">
          <motion.div
            className="absolute top-10 left-10 w-32 h-32 bg-blue-400 rounded-full"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-24 h-24 bg-purple-400 rounded-full"
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{ duration: 4, repeat: Infinity, delay: 1 }}
          />
        </div>

        {/* Connections */}
        <svg className="absolute inset-0 w-full h-full">
          {mapData.connections.map((connection, index) => {
            const fromNode = mapData.nodes.find(n => n.id === connection.from);
            const toNode = mapData.nodes.find(n => n.id === connection.to);
            
            if (!fromNode || !toNode) return null;

            const fromX = (fromNode.position.x / 100) * 1000;
            const fromY = (fromNode.position.y / 100) * 700;
            const toX = (toNode.position.x / 100) * 1000;
            const toY = (toNode.position.y / 100) * 700;

            return (
              <motion.g key={index}>
                <motion.line
                  x1={fromX}
                  y1={fromY}
                  x2={toX}
                  y2={toY}
                  stroke={getConnectionColor(connection.type)}
                  strokeWidth="4"
                  strokeDasharray={connection.type === 'fast-track' ? '8,4' : '0'}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ 
                    pathLength: showPath ? 1 : 0,
                    opacity: showPath ? 1 : 0
                  }}
                  transition={{ duration: 1.5, delay: index * 0.3 }}
                />
                <motion.circle
                  cx={toX}
                  cy={toY}
                  r="6"
                  fill={getConnectionColor(connection.type)}
                  initial={{ scale: 0 }}
                  animate={{ scale: showPath ? 1 : 0 }}
                  transition={{ duration: 0.5, delay: index * 0.3 + 1 }}
                />
                <motion.text
                  x={(fromX + toX) / 2}
                  y={(fromY + toY) / 2 - 10}
                  textAnchor="middle"
                  className="text-xs font-medium fill-gray-600"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: showPath ? 1 : 0 }}
                  transition={{ duration: 0.5, delay: index * 0.3 + 1.5 }}
                >
                  {connection.duration}
                </motion.text>
              </motion.g>
            );
          })}
        </svg>

        {/* Career Nodes */}
        {mapData.nodes.map((node, index) => (
          <motion.div
            key={node.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer ${
              selectedNode?.id === node.id ? 'z-20' : 'z-10'
            }`}
            style={{
              left: `${node.position.x}%`,
              top: `${node.position.y}%`
            }}
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ 
              scale: animationPhase >= 1 ? 1 : 0,
              opacity: animationPhase >= 1 ? 1 : 0,
              rotate: animationPhase >= 1 ? 0 : -180
            }}
            transition={{ 
              delay: index * 0.2,
              duration: 0.8,
              type: "spring",
              stiffness: 100
            }}
            whileHover={{ 
              scale: 1.15,
              rotate: 5,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedNode(selectedNode?.id === node.id ? null : node)}
            onMouseEnter={() => setHoveredNode(node)}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <div className={`relative w-32 h-32 rounded-2xl bg-gradient-to-r ${getNodeColor(node.type)} shadow-xl flex flex-col items-center justify-center text-white font-bold text-sm text-center p-3 transition-all duration-300 ${
              hoveredNode?.id === node.id ? 'shadow-2xl scale-110' : ''
            } ${patterns ? `pattern-${getPattern(node.type)}` : ''}`}>
              <motion.div
                className="absolute inset-0 rounded-2xl bg-white opacity-20"
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.2, 0.4, 0.2]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div className="relative z-10">
                <div className={`text-xs mb-1 ${largeText ? 'text-sm' : ''}`}>{node.title}</div>
                <div className={`text-xs opacity-90 ${largeText ? 'text-sm' : ''}`}>{node.experience}</div>
                <div className={`text-xs font-bold mt-1 ${largeText ? 'text-sm' : ''}`}>
                  ₹{(node.salary.min / 100000).toFixed(1)}-{(node.salary.max / 100000).toFixed(1)}L
                </div>
              </div>
              
              {/* Demand indicator with accessibility features */}
              <div className={`absolute -top-2 -right-2 w-6 h-6 ${getColorBlindSafeColor('entry', 'node')} rounded-full flex items-center justify-center text-xs font-bold ${patterns ? 'pattern-dots' : ''}`}>
                {node.demand}
              </div>
              
              {/* Accessibility: Add text labels for screen readers */}
              <div className="sr-only">
                {node.title} level, {node.experience} experience, salary range {node.salary.min} to {node.salary.max} rupees, demand score {node.demand} percent
              </div>
            </div>
          </motion.div>
        ))}

        {/* Specialization Paths */}
        {mapData.specializations.map((spec, index) => {
          const fromNode = mapData.nodes.find(n => n.id === spec.from);
          if (!fromNode) return null;

          return (
            <motion.div
              key={index}
              className="absolute transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${fromNode.position.x + (index % 2 === 0 ? -25 : 25)}%`,
                top: `${fromNode.position.y + 15}%`
              }}
              initial={{ scale: 0, opacity: 0, y: 20 }}
              animate={{ 
                scale: animationPhase >= 2 ? 1 : 0,
                opacity: animationPhase >= 2 ? 1 : 0,
                y: animationPhase >= 2 ? 0 : 20
              }}
              transition={{ delay: 1 + index * 0.2, duration: 0.6 }}
            >
              <div className={`w-24 h-24 rounded-xl ${getColorBlindSafeColor('specialization', 'node')} shadow-lg flex flex-col items-center justify-center text-white font-bold text-xs text-center p-2 ${patterns ? `pattern-${getPattern('specialization')}` : ''}`}>
                <div className={`text-xs mb-1 ${largeText ? 'text-sm' : ''}`}>{spec.title}</div>
                <div className={`text-xs opacity-90 ${largeText ? 'text-sm' : ''}`}>{spec.demand}% demand</div>
                
                {/* Accessibility: Add text labels for screen readers */}
                <div className="sr-only">
                  {spec.title} specialization, demand score {spec.demand} percent
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Enhanced Node Details */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mt-8 p-8 bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl border border-gray-200"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${getNodeColor(selectedNode.type)} flex items-center justify-center text-white font-bold text-lg`}>
                  {selectedNode.title.split(' ')[0]}
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-textPrimary">{selectedNode.title}</h3>
                  <p className="text-textSecondary text-lg">{selectedNode.experience}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600 hover:text-gray-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Roles */}
              <div>
                <h4 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
                  <span className={`w-2 h-2 ${getBackgroundColor('primary')} rounded-full mr-3`}></span>
                  Typical Roles
                </h4>
                <div className="space-y-3">
                  {selectedNode.roles.map((role, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="px-4 py-3 bg-blue-100 text-blue-800 rounded-xl text-sm font-medium hover:bg-blue-200 transition-colors"
                    >
                      {role}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Skills */}
              <div>
                <h4 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
                  <span className={`w-2 h-2 ${getBackgroundColor('success')} rounded-full mr-3`}></span>
                  Key Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.skills.map((skill, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="px-3 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium hover:bg-green-200 transition-colors"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Salary & Stats */}
              <div>
                <h4 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
                  <span className={`w-2 h-2 ${getBackgroundColor('secondary')} rounded-full mr-3`}></span>
                  Compensation & Stats
                </h4>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-green-100 to-green-200 rounded-xl">
                    <div className={`text-2xl font-bold ${getTextColor('success')}`}>
                      ₹{(selectedNode.salary.min / 100000).toFixed(1)}L - ₹{(selectedNode.salary.max / 100000).toFixed(1)}L
                    </div>
                    <div className="text-sm text-green-700">Annual Salary Range</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-blue-100 rounded-lg text-center">
                      <div className={`text-lg font-bold ${getTextColor('primary')}`}>{selectedNode.demand}%</div>
                      <div className={`text-xs ${getTextColor('primary', 'dark')}`}>Demand</div>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-lg text-center">
                      <div className="text-lg font-bold text-purple-600">{selectedNode.growth}%</div>
                      <div className="text-xs text-purple-700">Growth</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Requirements */}
              <div>
                <h4 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
                  <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                  Requirements
                </h4>
                <div className="space-y-2">
                  {selectedNode.requirements.map((req, index) => (
                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Challenges */}
              <div>
                <h4 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
                  <span className={`w-2 h-2 ${getBackgroundColor('error')} rounded-full mr-3`}></span>
                  Challenges
                </h4>
                <div className="space-y-2">
                  {selectedNode.challenges.map((challenge, index) => (
                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                      <span className={`w-1.5 h-1.5 ${getBackgroundColor('error')} rounded-full`}></span>
                      <span>{challenge}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Opportunities */}
              <div>
                <h4 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-3"></span>
                  Opportunities
                </h4>
                <div className="space-y-2">
                  {selectedNode.opportunities.map((opp, index) => (
                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      <span>{opp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Legend */}
      <div className="mt-8 p-6 bg-gradient-to-r from-gray-100 to-blue-100 rounded-xl">
        <h4 className="text-lg font-semibold text-textPrimary mb-4">Map Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-3">
            <div className={`w-6 h-6 ${getBackgroundColor('primary')} rounded-full`}></div>
            <span className="text-sm font-medium">Normal Progression</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-amber-500 rounded-full" style={{ background: 'repeating-linear-gradient(45deg, #F59E0B, #F59E0B 5px, transparent 5px, transparent 10px)' }}></div>
            <span className="text-sm font-medium">Fast Track</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-indigo-500 rounded-full"></div>
            <span className="text-sm font-medium">Specialization</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className={`w-6 h-6 ${getBackgroundColor('success')} rounded-full`}></div>
            <span className="text-sm font-medium">Demand Score</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerMap;
