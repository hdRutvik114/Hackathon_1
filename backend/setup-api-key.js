#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔑 DeepSeek API Key Setup');
console.log('========================\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExists = fs.existsSync(envPath);

if (envExists) {
  console.log('✅ .env file already exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Check if API key is already set
  if (envContent.includes('OPENROUTER_API_KEY=your_actual_api_key_here')) {
    console.log('⚠️  API key not configured yet');
    console.log('\n📝 To set up your API key:');
    console.log('1. Get your free API key from: https://openrouter.ai/');
    console.log('2. Edit backend/.env file');
    console.log('3. Replace "your_actual_api_key_here" with your actual API key');
    console.log('4. Restart the backend server');
  } else {
    console.log('✅ API key appears to be configured');
  }
} else {
  console.log('📝 Creating .env file...');
  
  const envContent = `# OpenRouter API Configuration
# Get your free API key from: https://openrouter.ai/
OPENROUTER_API_KEY=your_actual_api_key_here
OPENROUTER_MODEL=deepseek/deepseek-r1-0528:free

# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration (if needed)
# DATABASE_URL=your_database_url_here
`;

  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env file created successfully');
    console.log('\n📝 Next steps:');
    console.log('1. Get your free API key from: https://openrouter.ai/');
    console.log('2. Edit backend/.env file');
    console.log('3. Replace "your_actual_api_key_here" with your actual API key');
    console.log('4. Restart the backend server');
  } catch (error) {
    console.error('❌ Failed to create .env file:', error.message);
    console.log('\n📝 Please create backend/.env manually with:');
    console.log('OPENROUTER_API_KEY=your_actual_api_key_here');
    console.log('OPENROUTER_MODEL=deepseek/deepseek-r1-0528:free');
    console.log('PORT=3001');
  }
}

console.log('\n🔧 Current Status:');
console.log('- Survey will work with fallback questions (no API key needed)');
console.log('- Analysis will work with fallback data (no API key needed)');
console.log('- To enable AI-generated questions, add your API key');
console.log('\n🚀 The application will work perfectly without an API key!');
