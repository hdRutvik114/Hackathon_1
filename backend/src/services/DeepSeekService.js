class DeepSeekService {
  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY;
    this.apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
    this.model = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-r1:free';
    
    // Rate limiting and request management
    this.requestQueue = [];
    this.isProcessingQueue = false;
    this.lastRequestTime = 0;
    this.minRequestInterval = 3000; // 3 seconds between requests
    this.maxRetries = 3;
    this.retryDelay = 2000; // 2 seconds
    
    // Check if API key is valid (not placeholder)
    const isValidApiKey = this.apiKey && 
      this.apiKey !== 'your_actual_api_key_here' && 
      (this.apiKey.startsWith('sk-or-') || this.apiKey.startsWith('sk-or-v1-')) && 
      this.apiKey.length > 20;
      
    console.log('DeepSeekService API Key validation:', {
      hasKey: !!this.apiKey,
      keyPrefix: this.apiKey?.substring(0, 10) + '...',
      isValid: isValidApiKey
    });
    
    console.log('DeepSeekService initialized:', {
      hasApiKey: isValidApiKey,
      apiUrl: this.apiUrl,
      model: this.model,
      mode: isValidApiKey ? 'API_ENABLED' : 'FALLBACK_MODE',
      rateLimit: `${this.minRequestInterval}ms between requests`
    });
    
    if (!isValidApiKey) {
      console.warn('⚠️ OPENROUTER_API_KEY not found or invalid');
      console.log('📝 To enable AI-generated questions, add your API key to backend/.env:');
      console.log('   OPENROUTER_API_KEY=your_actual_api_key_here');
      console.log('🔗 Get your free API key from: https://openrouter.ai/');
      console.log('🔄 Using fallback questions until valid API key is provided');
    } else {
      console.log('✅ OpenRouter API key found - AI questions enabled');
    }
  }

  // Rate-limited API request method with retry logic
  async makeApiRequest(messages, temperature = 0.5, maxTokens = 2000, retryCount = 0) {
    try {
      // Check if we need to wait before making the request
      const timeSinceLastRequest = Date.now() - this.lastRequestTime;
      if (timeSinceLastRequest < this.minRequestInterval) {
        const waitTime = this.minRequestInterval - timeSinceLastRequest;
        console.log(`⏳ Rate limiting: waiting ${waitTime}ms before next request`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }

      console.log(`🚀 Making API request (attempt ${retryCount + 1}/${this.maxRetries + 1})`);
      console.log('API Request details:', {
        url: this.apiUrl,
        model: this.model,
        apiKeyPrefix: this.apiKey?.substring(0, 10) + '...',
        messageCount: messages.length
      });
      this.lastRequestTime = Date.now();

      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3001",
          "X-Title": "My App",
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          temperature: temperature,
          max_tokens: maxTokens
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      // Handle different response status codes
      if (response.status === 429) {
        // Rate limit exceeded
        const retryAfter = response.headers.get('retry-after');
        const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : this.retryDelay * (retryCount + 1);
        console.log(`⚠️ Rate limit exceeded. Waiting ${waitTime}ms before retry`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        return this.makeApiRequest(messages, temperature, maxTokens, retryCount + 1);
      }

      if (response.status === 401) {
        const errorText = await response.text();
        console.error('🔑 Authentication failed - API key invalid or expired');
        console.error('Response details:', {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: errorText
        });
        throw new Error(`Authentication failed: ${errorText}`);
      }

      if (response.status === 403) {
        console.error('🚫 Access forbidden - check API key permissions');
        throw new Error('Access forbidden');
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ API request failed: ${response.status} ${response.statusText}`);
        console.error('Error details:', errorText);
        
        // Retry for server errors (5xx) or temporary issues
        if (response.status >= 500 && retryCount < this.maxRetries) {
          console.log(`🔄 Retrying in ${this.retryDelay}ms...`);
          await new Promise(resolve => setTimeout(resolve, this.retryDelay));
          return this.makeApiRequest(messages, temperature, maxTokens, retryCount + 1);
        }
        
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ API request successful');
      
      // Validate response structure
      if (!data.choices || !Array.isArray(data.choices) || data.choices.length === 0) {
        throw new Error('Invalid API response structure: no choices found');
      }

      if (!data.choices[0].message || !data.choices[0].message.content) {
        throw new Error('Invalid API response structure: no message content found');
      }

      return data;

    } catch (error) {
      console.error(`❌ API request error (attempt ${retryCount + 1}):`, error.message);
      
      // Handle specific error types
      if (error.name === 'AbortError') {
        console.error('⏰ Request timeout - API call took too long');
        throw new Error('API request timeout - please try again');
      }
      
      if (error.message.includes('ECONNRESET') || error.message.includes('ECONNREFUSED')) {
        console.error('🔌 Connection error - network issue');
        if (retryCount < this.maxRetries) {
          console.log(`🔄 Retrying connection in ${this.retryDelay * (retryCount + 1)}ms...`);
          await new Promise(resolve => setTimeout(resolve, this.retryDelay * (retryCount + 1)));
          return this.makeApiRequest(messages, temperature, maxTokens, retryCount + 1);
        }
      }
      
      // Retry for network errors or temporary issues
      if (retryCount < this.maxRetries && (
        error.message.includes('fetch') || 
        error.message.includes('network') ||
        error.message.includes('timeout')
      )) {
        console.log(`🔄 Retrying in ${this.retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.makeApiRequest(messages, temperature, maxTokens, retryCount + 1);
      }
      
      throw error;
    }
  }

  // Generate dashboard using DeepSeek API
  async generateDashboard(surveySession) {
    try {
      // If no valid API key, use fallback dashboard
      const isValidApiKey = this.apiKey && 
        this.apiKey !== 'your_actual_api_key_here' && 
        (this.apiKey.startsWith('sk-or-') || this.apiKey.startsWith('sk-or-v1-')) && 
        this.apiKey.length > 20;
        
      if (!isValidApiKey) {
        console.log('⚠️ No valid API key available, using fallback dashboard');
        return this.generateFallbackDashboard(surveySession);
      }
      
      // Use AI API for dashboard generation
      console.log('🤖 Generating AI-powered dashboard');

      const systemPrompt = `You are DeepSeek — a friendly, patient, and pragmatic AI career coach. Your goal: ask engaging, scenario-based, non-boring questions to understand a user's interests, abilities, constraints and goals and then output a structured, actionable career dashboard. Keep language simple and supportive, avoid jargon unless the user asks for detail. Do not attempt to access external systems directly — instead return clearly-labeled keywords and URLs that the backend should fetch/scrape. When asked to localize, generate translatable keys rather than inline translations. Respect privacy; never ask for sensitive personal data (SSN, payment info). Limit total Qs to about 12–15 per survey including follow-ups. For beginner flows: begin with the 3 predefined questions then pivot. For experienced flows: begin with interest/skill mapping. Always produce final JSON strictly matching the output_schema. When asked for course or scholarship links, return search keywords + suggested domains (e.g., 'NPTEL', 'Coursera', 'Udemy', 'government scholarship portals').`;

      // Format all answers for better AI understanding
      const formattedAnswers = surveySession.answers.map(answer => ({
        question_id: answer.question_id,
        question_text: answer.question_text || `Question ${answer.question_id}`,
        answer: answer.answer,
        ui_type: answer.ui_type,
        timestamp: answer.timestamp
      }));

      const userPrompt = `Analyze these 5 survey answers and provide comprehensive career recommendations:

${formattedAnswers.map((q, i) => `${i+1}. ${q.question_text}: ${q.answer}`).join('\n')}

Generate a complete career dashboard with the EXACT JSON structure below. Include realistic salary ranges in INR, demand scores, work-life balance metrics, and detailed skill gaps.

CRITICAL: Return ONLY valid JSON matching this exact structure:

{
  "user_id": "string",
  "timestamp": "string (ISO date-time)",
  "dashboard_id": "string",
  "profile_summary": "string (2-3 sentences about user's career profile)",
  "recommended_careers": [
    {
      "career_name": "string",
      "match_percent": 85,
      "trend": "rising",
      "expected_entry_roles": ["Junior Developer", "Frontend Developer", "Backend Developer"],
      "skill_gap": [
        {
          "skill": "Python Programming",
          "gap_level": 30,
          "how_to_close": "Take online Python courses and build projects"
        },
        {
          "skill": "System Design",
          "gap_level": 60,
          "how_to_close": "Study system design patterns and practice with real-world scenarios"
        }
      ],
      "salary_range_INR": {"low": 600000, "high": 1500000},
      "demand_score": 90,
      "remote_ratio": 80,
      "stress_level": 60,
      "work_life_balance": 70,
      "pros": ["High salary potential", "Remote work options", "Continuous learning", "High demand"],
      "cons": ["Long hours sometimes", "Constant technology changes", "Competitive field"],
      "resources": [
        {
          "type": "course",
          "title": "Complete Web Development Bootcamp",
          "url_search_keywords": ["web development bootcamp"],
          "suggested_domains": ["freecodecamp.org", "coursera.org"],
          "credibility_hint": "Platform"
        }
      ]
    }
  ],
  "best_match_overall": {"career_name": "string", "match_percent": 85},
  "timeline_to_entry_months": 12,
  "weekly_update_hint": "Your dashboard will be updated weekly with the latest job market trends and salary information.",
  "history_comparison": {
    "previous_dashboard_id": null,
    "delta_summary": "First career assessment completed",
    "improvements_suggested": ["Complete skill assessments", "Build portfolio projects"]
  },
  "localization_keys": {},
  "accessibility_recommendations": {}
}

IMPORTANT: 
- Generate 3-5 career recommendations based on the survey answers
- Use realistic Indian salary ranges (INR)
- Include specific skill gaps with actionable advice
- Make the profile summary personal and engaging
- Ensure all numeric values are realistic (0-100 for percentages, 0-100 for scores)`;

      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ];

      const data = await this.makeApiRequest(messages, 0.3, 2000);
      const dashboard = JSON.parse(data.choices[0].message.content);
      
      // Add required fields
      dashboard.user_id = surveySession.user_id;
      dashboard.timestamp = new Date().toISOString();
      dashboard.dashboard_id = `dashboard_${Date.now()}`;

      return dashboard;

    } catch (error) {
      console.error('Error generating dashboard:', error);
      console.log('Falling back to dynamic dashboard based on answers');
      // Return a fallback dashboard if API fails
      return this.generateFallbackDashboard(surveySession);
    }
  }

  // Generate dynamic follow-up questions
  async generateDynamicQuestions(conversation, remainingQuestions, surveyType, language = 'en') {
    try {
      console.log('🤖 DeepSeek API generating dynamic questions based on conversation:', conversation);
      
      // If no valid API key, use fallback questions
    const isValidApiKey = this.apiKey && 
      this.apiKey !== 'your_actual_api_key_here' && 
      (this.apiKey.startsWith('sk-or-') || this.apiKey.startsWith('sk-or-v1-')) && 
      this.apiKey.length > 20;
        
      if (!isValidApiKey) {
        console.log('⚠️ No valid API key available, using fallback questions');
        return this.generateFallbackQuestions(surveyType);
      }

      // Prepare the conversation context
      const conversationText = conversation.map(c => 
        `Q: ${c.question_id} | A: ${c.answer}`
      ).join('\n');

      const systemPrompt = `You are DeepSeek — a friendly, patient, and pragmatic AI career coach. Generate up to 5 engaging, SCENARIO-BASED follow-up questions based on the conversation so far.

CRITICAL REQUIREMENTS:
1. Questions must be SCENARIO-BASED and engaging (not boring)
2. Use concrete, relatable situations that feel like real-life scenarios
3. Keep language simple, supportive, and conversational
4. Each question should feel like a friendly chat with a mentor
5. Generate 5 questions per batch to provide comprehensive assessment
6. Vary question types: mix choice, slider, and text questions
7. Make scenarios specific and relatable to the user's interests
8. Cover different aspects: work style, leadership, problem-solving, communication, learning

For each question, provide:
- 'id': unique identifier (e.g., 'ai_q1', 'ai_q2', 'ai_q3')
- 'text': the scenario-based question text
- 'ui_type': either 'text', 'slider', or 'choice'
- 'rationale': why this question helps understand career preferences

IMPORTANT: If ui_type is 'choice', you MUST include a 'choices' array with 3-4 relevant options.
If ui_type is 'slider', include 'min', 'max', 'min_label', 'max_label' properties.
If ui_type is 'text', no additional properties needed.

SCENARIO-BASED EXAMPLES:
- Instead of "What skills do you have?" → "Imagine you're helping a friend organize a school event. Which part would you naturally take charge of: coordinating with vendors, designing posters, managing the budget, or handling logistics?"
- Instead of "What's your work style?" → "Picture this: You have a big project due next week. Do you prefer to work on it steadily each day, power through it in one intense session, collaborate with others, or break it into smaller tasks?"
- Instead of "What's your ideal salary?" → "Imagine you're offered two jobs: one pays $50k but you'd work on exciting projects you're passionate about, and another pays $80k but involves routine tasks. Which would you choose?"
- Instead of "What's your leadership style?" → "Your team is behind on a project deadline. How would you handle it: rally everyone for an all-nighter, delegate tasks and check in regularly, work alone to catch up, or call a meeting to brainstorm solutions?"

Generate diverse, engaging scenarios that help understand the user's personality, work preferences, and career motivations.`;

      const userPrompt = `Conversation so far:
${conversationText}

Survey Type: ${surveyType}
Language: ${language}
Remaining Questions: ${remainingQuestions}

Generate 5 comprehensive scenario-based questions that will help understand the user's career preferences, work style, leadership approach, problem-solving methods, and learning preferences. Make each question engaging and relatable.`;

      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ];

      const data = await this.makeApiRequest(messages, 0.3, 2000);
      console.log('OpenRouter API Response:', data);

      const rawContent = data.choices[0].message.content;
      console.log('Raw AI content:', rawContent);

      // Try to parse JSON from the response
      try {
        // First try to find a JSON array in the response
        let jsonString = rawContent;
        
        // Look for JSON array pattern
        const jsonArrayMatch = rawContent.match(/\[[\s\S]*\]/);
        if (jsonArrayMatch) {
          jsonString = jsonArrayMatch[0];
        } else {
          // If no JSON array found, try to extract individual question objects
          const questionMatches = rawContent.match(/`id:\s*([^`]+)`[\s\S]*?`rationale:\s*([^`]+)`/g);
          if (questionMatches) {
            const questions = questionMatches.map((match, index) => {
              const idMatch = match.match(/`id:\s*([^`]+)`/);
              const textMatch = match.match(/\*\*text\*\*:\s*"([^"]+)"/);
              const uiTypeMatch = match.match(/`ui_type`:\s*([a-z]+)/);
              const choicesMatch = match.match(/`choices`:\s*\[([^\]]+)\]/);
              const rationaleMatch = match.match(/`rationale`:\s*([^`]+)`/);
              const minMatch = match.match(/`min`:\s*(\d+)/);
              const maxMatch = match.match(/`max`:\s*(\d+)/);
              const minLabelMatch = match.match(/`min_label`:\s*"([^"]+)"/);
              const maxLabelMatch = match.match(/`max_label`:\s*"([^"]+)"/);
              
              const question = {
                id: idMatch ? idMatch[1].trim() : `ai_q${index + 1}`,
                text: textMatch ? textMatch[1].trim() : 'Please tell me more about your preferences',
                ui_type: uiTypeMatch ? uiTypeMatch[1].trim() : 'text',
                rationale: rationaleMatch ? rationaleMatch[1].trim() : 'Understanding your preferences better'
              };
              
              // Add choices for choice questions
              if (question.ui_type === 'choice' && choicesMatch) {
                const choicesText = choicesMatch[1];
                const choices = choicesText.split(',').map(choice => {
                  const cleanChoice = choice.trim().replace(/^[a-d]\)\s*/, '');
                  return cleanChoice;
                });
                question.choices = choices;
              } else if (question.ui_type === 'choice') {
                question.choices = ['Option 1', 'Option 2', 'Option 3', 'Option 4'];
              }
              
              // Add slider properties for slider questions
              if (question.ui_type === 'slider') {
                question.min = minMatch ? parseInt(minMatch[1]) : 1;
                question.max = maxMatch ? parseInt(maxMatch[1]) : 10;
                question.min_label = minLabelMatch ? minLabelMatch[1] : 'Low';
                question.max_label = maxLabelMatch ? maxLabelMatch[1] : 'High';
              }
              
              return question;
            });
            
            console.log('✅ Parsed questions from markdown format:', questions);
            return questions.slice(0, 5);
          }
        }
        
        const questions = JSON.parse(jsonString);
        console.log('Parsed questions from AI:', questions);

        // Validate and enhance questions
        const validatedQuestions = questions.map((q, index) => {
          const question = {
            id: q.id || `ai_q${index + 1}`,
            text: q.text || 'Please tell me more about your preferences',
            ui_type: q.ui_type || 'text',
            rationale: q.rationale || 'Understanding your preferences better'
          };

          // Add choices for choice questions
          if (question.ui_type === 'choice' && q.choices && Array.isArray(q.choices)) {
            question.choices = q.choices;
          } else if (question.ui_type === 'choice') {
            // Add default choices if missing
            question.choices = ['Option 1', 'Option 2', 'Option 3', 'Option 4'];
          }

          // Add slider properties for slider questions
          if (question.ui_type === 'slider') {
            question.min = q.min || 1;
            question.max = q.max || 10;
            question.min_label = q.min_label || 'Low';
            question.max_label = q.max_label || 'High';
          }

          return question;
        });

        console.log('✅ DeepSeek API generated questions:', validatedQuestions);
        // Return up to 5 questions for comprehensive assessment
        return validatedQuestions.slice(0, 5);

      } catch (parseError) {
        console.error('Error parsing AI response as JSON:', parseError);
        console.log('Raw content that failed to parse:', rawContent);
        return this.generateDynamicFallbackQuestions(conversation, surveyType);
      }

    } catch (error) {
      console.error('OpenRouter API Error:', error.message);
      console.log('Falling back to dynamic questions based on conversation');
      return this.generateDynamicFallbackQuestions(conversation, surveyType);
    }
  }


  // Fallback dashboard if API fails
  generateFallbackDashboard(surveySession) {
    console.log('🔄 Generating dynamic fallback dashboard based on survey answers');
    
    // Analyze answers to provide more relevant fallback
    const answers = surveySession.answers || [];
    console.log('Survey answers for analysis:', answers);
    
    // More comprehensive analysis of user interests
    const answerText = answers.map(a => a.answer?.toString().toLowerCase() || '').join(' ');
    
    const hasTechInterest = answerText.includes('computer') || 
                           answerText.includes('programming') || 
                           answerText.includes('technology') ||
                           answerText.includes('mathematics') ||
                           answerText.includes('science');
    
    const hasHelpingInterest = answerText.includes('helping') || 
                              answerText.includes('others') ||
                              answerText.includes('social');
    
    const hasPeopleInterest = answerText.includes('people') || 
                             answerText.includes('communication') ||
                             answerText.includes('team');
    
    const hasCreativeInterest = answerText.includes('creativity') || 
                               answerText.includes('arts') ||
                               answerText.includes('design');
    
    const hasDataInterest = answerText.includes('data') || 
                           answerText.includes('analysis') ||
                           answerText.includes('research');
    
    const hasBusinessInterest = answerText.includes('business') || 
                               answerText.includes('management') ||
                               answerText.includes('leadership');
    
    console.log('Interest analysis:', {
      hasTechInterest,
      hasHelpingInterest,
      hasPeopleInterest,
      hasCreativeInterest,
      hasDataInterest,
      hasBusinessInterest
    });

    // Generate context-aware fallback careers based on survey responses
    let recommendedCareers = [];
    
    // Tech-related careers
    if (hasTechInterest) {
      if (hasDataInterest) {
      recommendedCareers.push({
          career_name: "Data Scientist",
          match_percent: 85,
          trend: "rising",
          expected_entry_roles: ["Junior Data Analyst", "Data Science Intern", "Business Analyst"],
          skill_gap: [
            {
              skill: "Python Programming",
              gap_level: 30,
              how_to_close: "Take Python courses and work on data analysis projects"
            },
            {
              skill: "Machine Learning",
              gap_level: 40,
              how_to_close: "Study ML algorithms and practice with Kaggle datasets"
            },
            {
              skill: "Statistics",
              gap_level: 25,
              how_to_close: "Take statistics courses and practice with real data"
            }
          ],
          salary_range_INR: { low: 600000, high: 1500000 },
          demand_score: 95,
          remote_ratio: 75,
          stress_level: 60,
          work_life_balance: 70,
          pros: ["High salary potential", "Growing field", "Diverse applications", "Remote friendly"],
          cons: ["Requires strong math skills", "Competitive", "Need to stay updated with new techniques"],
          resources: [
            {
              type: "course",
              title: "Data Science Specialization",
              url_search_keywords: ["data science course", "machine learning bootcamp"],
              suggested_domains: ["coursera.org", "edx.org", "udacity.com"],
              credibility_hint: "University level"
            }
          ]
        });
      } else {
        recommendedCareers.push({
          career_name: "Software Engineer",
        match_percent: 80,
        trend: "rising",
        expected_entry_roles: ["Junior Developer", "Frontend Developer", "Backend Developer"],
        skill_gap: [
          {
            skill: "Programming Languages",
            gap_level: 25,
            how_to_close: "Start with Python or JavaScript, build projects"
          },
          {
            skill: "Problem Solving",
            gap_level: 15,
            how_to_close: "Practice coding challenges on LeetCode"
            },
            {
              skill: "System Design",
              gap_level: 35,
              how_to_close: "Study system design patterns and practice with real-world scenarios"
          }
        ],
          salary_range_INR: { low: 500000, high: 1400000 },
        demand_score: 90,
        remote_ratio: 80,
        stress_level: 65,
        work_life_balance: 75,
        pros: ["High demand", "Excellent salary growth", "Remote work options", "Creative problem solving"],
        cons: ["Long hours during deadlines", "Constant learning required", "Sitting for long periods"],
        resources: [
          {
            type: "course",
            title: "Complete Web Development Bootcamp",
            url_search_keywords: ["web development bootcamp", "full stack developer course"],
            suggested_domains: ["freecodecamp.org", "coursera.org", "udemy.com"],
              credibility_hint: "Platform"
          }
        ]
      });
      }
    }

    // Design and creative careers
    if (hasCreativeInterest || hasHelpingInterest) {
      if (hasTechInterest) {
      recommendedCareers.push({
          career_name: "UX/UI Designer",
          match_percent: 85,
        trend: "rising",
        expected_entry_roles: ["UX Designer", "UI Designer", "Product Designer"],
        skill_gap: [
          {
            skill: "Design Tools",
              gap_level: 30,
              how_to_close: "Learn Figma, Adobe XD, and Sketch through online tutorials"
          },
          {
            skill: "User Research",
              gap_level: 25,
            how_to_close: "Take UX research courses and practice user interviews"
            },
            {
              skill: "Prototyping",
              gap_level: 20,
              how_to_close: "Practice with Figma prototypes and user testing"
            }
          ],
          salary_range_INR: { low: 400000, high: 1000000 },
          demand_score: 90,
          remote_ratio: 75,
          stress_level: 50,
          work_life_balance: 85,
          pros: ["Creative work", "Helping users", "Good work-life balance", "Growing field", "Tech integration"],
        cons: ["Subjective feedback", "Client revisions", "Need to stay updated with trends"],
        resources: [
          {
            type: "course",
            title: "UX Design Fundamentals",
            url_search_keywords: ["UX design course", "user experience design bootcamp"],
            suggested_domains: ["coursera.org", "udemy.com", "interaction-design.org"],
              credibility_hint: "Platform"
          }
        ]
      });
      } else {
        recommendedCareers.push({
          career_name: "Graphic Designer",
          match_percent: 75,
          trend: "stable",
          expected_entry_roles: ["Junior Graphic Designer", "Visual Designer", "Brand Designer"],
          skill_gap: [
            {
              skill: "Adobe Creative Suite",
              gap_level: 35,
              how_to_close: "Take Adobe courses and practice with real projects"
            },
            {
              skill: "Typography",
              gap_level: 25,
              how_to_close: "Study typography principles and practice with different fonts"
            }
          ],
          salary_range_INR: { low: 300000, high: 700000 },
          demand_score: 70,
          remote_ratio: 60,
          stress_level: 45,
          work_life_balance: 80,
          pros: ["Creative freedom", "Portfolio-based work", "Flexible schedule", "Visual impact"],
          cons: ["Client revisions", "Tight deadlines", "Need to stay updated with design trends"],
          resources: [
            {
              type: "course",
              title: "Graphic Design Masterclass",
              url_search_keywords: ["graphic design course", "adobe illustrator tutorial"],
              suggested_domains: ["skillshare.com", "udemy.com", "coursera.org"],
              credibility_hint: "Platform"
            }
          ]
        });
      }
    }

    if (hasPeopleInterest) {
      recommendedCareers.push({
        career_name: "Project Manager",
        match_percent: 70,
        trend: "stable",
        expected_entry_roles: ["Project Coordinator", "Assistant Project Manager", "Scrum Master"],
        skill_gap: [
          {
            skill: "Project Management Tools",
            gap_level: 35,
            how_to_close: "Learn Jira, Asana, and Microsoft Project"
          },
          {
            skill: "Leadership",
            gap_level: 20,
            how_to_close: "Take leadership courses and practice team management"
          }
        ],
        salary_range_INR: { low: 450000, high: 1000000 },
        demand_score: 80,
        remote_ratio: 60,
        stress_level: 70,
        work_life_balance: 65,
        pros: ["People interaction", "Leadership opportunities", "Good salary", "Transferable skills"],
        cons: ["High responsibility", "Stressful deadlines", "Managing difficult stakeholders"],
        resources: [
          {
            type: "course",
            title: "Project Management Professional (PMP) Certification",
            url_search_keywords: ["PMP certification course", "project management training"],
            suggested_domains: ["pmi.org", "coursera.org", "udemy.com"],
            credibility_hint: "certification"
          }
        ]
      });
    }

    // Add more diverse career options based on combinations
    if (hasDataInterest && !hasTechInterest) {
      recommendedCareers.push({
        career_name: "Market Research Analyst",
        match_percent: 80,
        trend: "rising",
        expected_entry_roles: ["Research Assistant", "Data Analyst", "Market Analyst"],
        skill_gap: [
          {
            skill: "Research Methods",
            gap_level: 30,
            how_to_close: "Take research methodology courses and practice surveys"
          },
          {
            skill: "Data Analysis",
            gap_level: 25,
            how_to_close: "Learn Excel, SPSS, and statistical analysis"
          }
        ],
        salary_range_INR: { low: 400000, high: 900000 },
        demand_score: 80,
        remote_ratio: 50,
        stress_level: 45,
        work_life_balance: 80,
        pros: ["Analytical work", "Growing field", "Diverse industries", "Research skills"],
        cons: ["Tight deadlines", "Need to stay updated with market trends", "Report writing"],
        resources: [
          {
            type: "course",
            title: "Market Research Fundamentals",
            url_search_keywords: ["market research course", "data analysis training"],
            suggested_domains: ["coursera.org", "udemy.com", "edx.org"],
            credibility_hint: "Platform"
          }
        ]
      });
    }

    // Default career if no specific interests detected
    if (recommendedCareers.length === 0) {
      recommendedCareers.push({
        career_name: "Business Analyst",
        match_percent: 65,
        trend: "stable",
        expected_entry_roles: ["Junior Business Analyst", "Data Analyst", "Operations Analyst"],
        skill_gap: [
          {
            skill: "Data Analysis",
            gap_level: 30,
            how_to_close: "Learn Excel, SQL, and basic statistics"
          },
          {
            skill: "Communication",
            gap_level: 20,
            how_to_close: "Practice presenting and writing reports"
          }
        ],
        salary_range_INR: { low: 300000, high: 700000 },
        demand_score: 75,
        remote_ratio: 50,
        stress_level: 60,
        work_life_balance: 70,
        pros: ["Good salary", "Stable career", "Varied work", "Transferable skills"],
        cons: ["Can be repetitive", "Requires attention to detail", "Client-facing pressure"],
        resources: [
          {
            type: "course",
            title: "Business Analysis Fundamentals",
            url_search_keywords: ["business analysis course", "data analysis training"],
            suggested_domains: ["coursera.org", "udemy.com", "linkedin.com"],
            credibility_hint: "platform"
          }
        ]
      });
    }

    // Generate dynamic profile summary based on survey responses
    let profileSummary = `Based on your ${answers.length} survey responses, we've identified ${recommendedCareers.length} career path${recommendedCareers.length > 1 ? 's' : ''} that align with your interests and skills.`;
    
    if (hasTechInterest && hasDataInterest) {
      profileSummary += " Your combination of technical skills and analytical thinking makes you well-suited for data-driven technology roles.";
    } else if (hasTechInterest) {
      profileSummary += " Your technical interests and problem-solving abilities position you well for software development and technology careers.";
    } else if (hasCreativeInterest) {
      profileSummary += " Your creative interests and design thinking make you a great fit for design and creative technology roles.";
    } else if (hasPeopleInterest) {
      profileSummary += " Your people skills and communication abilities make you well-suited for management and client-facing roles.";
    } else if (hasDataInterest) {
      profileSummary += " Your analytical thinking and data interest make you well-suited for research and analysis roles.";
    } else {
      profileSummary += " Your diverse interests show potential for various career paths, with the recommended options offering good growth opportunities.";
    }
    
    // Generate dynamic timeline based on career complexity
    let timelineToEntry = 6; // Default
    if (recommendedCareers.some(c => c.career_name.includes('Data Scientist') || c.career_name.includes('Software Engineer'))) {
      timelineToEntry = 12; // More complex technical roles
    } else if (recommendedCareers.some(c => c.career_name.includes('Designer'))) {
      timelineToEntry = 8; // Design roles
    } else if (recommendedCareers.some(c => c.career_name.includes('Manager') || c.career_name.includes('Analyst'))) {
      timelineToEntry = 6; // Business roles
    }

    return {
      user_id: surveySession.user_id,
      timestamp: new Date().toISOString(),
      dashboard_id: `dashboard_${Date.now()}`,
      profile_summary: profileSummary,
      recommended_careers: recommendedCareers,
      best_match_overall: recommendedCareers[0] ? { 
        career_name: recommendedCareers[0].career_name, 
        match_percent: recommendedCareers[0].match_percent 
      } : { career_name: "Business Analyst", match_percent: 65 },
      timeline_to_entry_months: timelineToEntry,
      weekly_update_hint: "Check for new job postings and skill development opportunities. Consider taking online courses to improve your skills.",
      history_comparison: {
        previous_dashboard_id: null,
        delta_summary: "First career assessment completed",
        improvements_suggested: [
          "Complete skill assessments to identify specific strengths",
          "Build portfolio projects to showcase your abilities",
          "Network with professionals in your chosen field"
        ]
      },
      localization_keys: {
        "profile_summary": "Based on your survey responses, we've identified career paths that align with your interests.",
        "weekly_update_hint": "Check for new job postings and skill development opportunities."
      },
      accessibility_recommendations: {
        "high_contrast": "Use high contrast mode for better readability",
        "screen_reader": "All content is screen reader friendly",
        "keyboard_navigation": "Full keyboard navigation support available"
      }
    };
  }

  // Generate dynamic fallback questions based on conversation
  generateDynamicFallbackQuestions(conversation, surveyType) {
    console.log('Generating dynamic fallback questions based on conversation:', conversation);
    
    // Analyze conversation to generate more relevant questions
    const hasTechInterest = conversation.some(c => 
      c.answer && (c.answer.toString().toLowerCase().includes('computer') || 
                   c.answer.toString().toLowerCase().includes('technology') ||
                   c.answer.toString().toLowerCase().includes('programming'))
    );
    
    const hasHelpingInterest = conversation.some(c => 
      c.answer && c.answer.toString().toLowerCase().includes('helping')
    );
    
    const hasPeopleInterest = conversation.some(c => 
      c.answer && c.answer.toString().toLowerCase().includes('people')
    );
    
    // Generate context-aware questions
    let contextQuestions = [];
    
    if (hasTechInterest) {
      contextQuestions.push({
        id: 'ai_tech_1',
        text: "Imagine you're building a mobile app. Which aspect would you be most excited to work on?",
        ui_type: 'choice',
        choices: ['User interface design', 'Backend functionality', 'Database management', 'Testing and debugging'],
        rationale: 'Understanding technical preferences and interests'
      });
    }
    
    if (hasHelpingInterest) {
      contextQuestions.push({
        id: 'ai_help_1',
        text: "Picture this: You're helping someone learn a new skill. How do you prefer to teach?",
        ui_type: 'choice',
        choices: ['Step-by-step tutorials', 'Hands-on practice', 'Visual demonstrations', 'One-on-one mentoring'],
        rationale: 'Understanding teaching and helping preferences'
      });
    }
    
    if (hasPeopleInterest) {
      contextQuestions.push({
        id: 'ai_people_1',
        text: "Imagine you're leading a team project. What's your preferred leadership style?",
        ui_type: 'choice',
        choices: ['Collaborative decision-making', 'Clear direction and delegation', 'Supportive coaching', 'Leading by example'],
        rationale: 'Understanding leadership and team interaction preferences'
      });
    }
    
    // Add general questions
    const generalQuestions = [
      {
        id: 'ai_general_1',
        text: "Picture this: You have a choice between working on a project that's challenging but uncertain, or one that's routine but guaranteed success. Which appeals to you more?",
        ui_type: 'choice',
        choices: ['Challenging but uncertain', 'Routine but guaranteed', 'Depends on the project', 'I prefer a mix of both'],
        rationale: 'Understanding risk tolerance and work preferences'
      },
      {
        id: 'ai_general_2',
        text: 'How important is having a clear career path versus exploring different opportunities?',
        ui_type: 'slider',
        min: 1,
        max: 10,
        min_label: 'Clear Career Path',
        max_label: 'Explore Opportunities',
        rationale: 'Understanding career planning preferences'
      }
    ];
    
    // Combine context and general questions
    const allQuestions = [...contextQuestions, ...generalQuestions];
    
    // Return up to 5 questions
    return allQuestions.slice(0, 5);
  }

  // Fallback questions if API fails
  generateFallbackQuestions(surveyType) {
    console.log('Generating fallback questions for survey type:', surveyType);
    
    const fallbackQuestions = {
      beginner: [
        {
          id: "ai_q1",
          text: "Imagine you're helping a friend organize a school event. Which part would you naturally take charge of?",
          ui_type: "choice",
          choices: ["Coordinating with vendors and suppliers", "Designing posters and promotional materials", "Managing the budget and finances", "Handling logistics and setup"],
          rationale: "Understanding natural leadership tendencies and interests"
        },
        {
          id: "ai_q2",
          text: "Picture this: You have a big project due next week. How do you prefer to approach it?",
          ui_type: "choice",
          choices: ["Work on it steadily each day", "Power through it in one intense session", "Collaborate with others throughout", "Break it into smaller tasks and tackle systematically"],
          rationale: "Understanding work style and project management preferences"
        },
        {
          id: "ai_q3",
          text: "How important is work-life balance versus career advancement to you?",
          ui_type: "slider",
          min: 1,
          max: 10,
          min_label: "Work-Life Balance",
          max_label: "Career Advancement",
          rationale: "Balancing personal priorities with professional goals"
        },
        {
          id: "ai_q4",
          text: "Describe a time when you felt most proud of something you accomplished. What made it special?",
          ui_type: "text",
          rationale: "Understanding what motivates and drives the user"
        },
        {
          id: "ai_q5",
          text: "Imagine you're in a group project and one team member isn't contributing. How would you handle it?",
          ui_type: "choice",
          choices: ["Talk to them privately to understand the issue", "Take on their work to ensure the project succeeds", "Bring it up in the group meeting", "Report it to the instructor/manager"],
          rationale: "Understanding conflict resolution and teamwork approach"
        },
        {
          id: "ai_q6",
          text: "Picture this: You have to choose between two internship opportunities. One is at a well-known company but doing routine work, the other is at a startup where you'd learn cutting-edge technology. Which appeals to you more?",
          ui_type: "choice",
          choices: ["The well-known company for prestige", "The startup for learning opportunities", "I'd try to negotiate both", "I'd research more before deciding"],
          rationale: "Understanding risk tolerance and learning preferences"
        },
        {
          id: "ai_q7",
          text: "How comfortable are you with public speaking and presenting ideas?",
          ui_type: "slider",
          min: 1,
          max: 10,
          min_label: "Very Uncomfortable",
          max_label: "Very Comfortable",
          rationale: "Understanding communication preferences and confidence levels"
        },
        {
          id: "ai_q8",
          text: "Imagine you're given a problem that has no clear solution. How do you typically approach it?",
          ui_type: "choice",
          choices: ["Research similar problems and solutions", "Break it down into smaller parts", "Ask others for their perspectives", "Try different approaches until something works"],
          rationale: "Understanding problem-solving methodology and learning style"
        },
        {
          id: "ai_q9",
          text: "Describe your ideal work environment. What makes you most productive and happy?",
          ui_type: "text",
          rationale: "Understanding environmental preferences and productivity factors"
        },
        {
          id: "ai_q10",
          text: "If you could learn any new skill right now, what would it be and why?",
          ui_type: "text",
          rationale: "Understanding learning interests and career aspirations"
        }
      ],
      experienced: [
        {
          id: "ai_q1",
          text: "Imagine you're offered two jobs: one pays $50k but you'd work on exciting projects you're passionate about, and another pays $80k but involves routine tasks. Which would you choose?",
          ui_type: "choice",
          choices: ["The $50k exciting project job", "The $80k routine job", "Negotiate for better pay at the exciting job", "Look for other options"],
          rationale: "Understanding priorities between passion and compensation"
        },
        {
          id: "ai_q2",
          text: "Your team is behind on a project deadline. How would you handle it?",
          ui_type: "choice",
          choices: ["Rally everyone for an all-nighter", "Delegate tasks and check in regularly", "Work alone to catch up", "Call a meeting to brainstorm solutions"],
          rationale: "Understanding leadership and problem-solving style"
        },
        {
          id: "ai_q3",
          text: "How important is having creative freedom versus following established processes?",
          ui_type: "slider",
          min: 1,
          max: 10,
          min_label: "Follow Processes",
          max_label: "Creative Freedom",
          rationale: "Understanding work environment preferences"
        },
        {
          id: "ai_q4",
          text: "What's the most challenging situation you've faced in your career, and how did you handle it?",
          ui_type: "text",
          rationale: "Understanding problem-solving abilities and resilience"
        },
        {
          id: "ai_q5",
          text: "Imagine you're leading a team and need to deliver bad news about project delays. How would you approach it?",
          ui_type: "choice",
          choices: ["Be direct and honest about the situation", "Focus on solutions and next steps", "Schedule individual meetings first", "Present it as a learning opportunity"],
          rationale: "Understanding leadership communication style and crisis management"
        },
        {
          id: "ai_q6",
          text: "Picture this: You're offered a promotion that requires relocating to another city. How important is location versus career advancement?",
          ui_type: "slider",
          min: 1,
          max: 10,
          min_label: "Location Matters Most",
          max_label: "Career Advancement",
          rationale: "Understanding work-life balance priorities and flexibility"
        },
        {
          id: "ai_q7",
          text: "Imagine you disagree with your manager's decision on a project approach. How would you handle it?",
          ui_type: "choice",
          choices: ["Present your case with data and alternatives", "Accept the decision and work with it", "Discuss it privately with the manager", "Gather team input before responding"],
          rationale: "Understanding professional communication and conflict resolution"
        },
        {
          id: "ai_q8",
          text: "What's your approach to mentoring junior colleagues or new team members?",
          ui_type: "choice",
          choices: ["Provide hands-on guidance and regular check-ins", "Give them space to learn independently", "Connect them with resources and let them explore", "Assign them challenging projects to accelerate growth"],
          rationale: "Understanding leadership style and teaching preferences"
        },
        {
          id: "ai_q9",
          text: "Describe a time when you had to learn a completely new technology or skill for work. How did you approach it?",
          ui_type: "text",
          rationale: "Understanding learning strategies and adaptability"
        },
        {
          id: "ai_q10",
          text: "If you could change one thing about your current industry or field, what would it be and why?",
          ui_type: "text",
          rationale: "Understanding industry perspective and innovation mindset"
        }
      ]
    };

    const questions = fallbackQuestions[surveyType] || fallbackQuestions.beginner;
    console.log('Generated fallback questions:', questions);
    return questions;
  }
}

module.exports = new DeepSeekService();
