#!/usr/bin/env node

/**
 * test-llm-config-simple.js
 * Simple test to check LLM model configuration without external dependencies
 * Usage: node test-llm-config-simple.js
 */

const fs = require('fs');
const path = require('path');

function parseEnvFile(filePath) {
  const envVars = {};
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          envVars[key] = valueParts.join('=').replace(/^["']|["']$/g, '');
        }
      }
    }
  }
  return envVars;
}

function loadGeminiModels() {
  const configPath = path.join(__dirname, 'config', 'gemini_models.json');
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return null;
}

function main() {
  console.log('🧪 LLM Configuration Check');
  console.log('==========================\n');

  // Load .env file
  const envVars = parseEnvFile('.env');
  console.log('📋 Environment Variables:');
  console.log(`   MODEL_REGION: ${envVars.MODEL_REGION || 'not set'}`);
  console.log(`   LLM_CHAT_MODEL: ${envVars.LLM_CHAT_MODEL || 'not set'}`);
  console.log(`   LLM_VISION_MODEL: ${envVars.LLM_VISION_MODEL || 'not set'}`);
  console.log(`   LLM_EMBEDDING_MODEL: ${envVars.LLM_EMBEDDING_MODEL || 'not set'}`);
  console.log(`   LLM_FALLBACK_MODEL: ${envVars.LLM_FALLBACK_MODEL || 'not set'}`);
  console.log(`   GOOGLE_API_KEY: ${envVars.GOOGLE_API_KEY ? 'set' : 'not set'}`);

  // Load gemini_models.json
  const geminiModels = loadGeminiModels();
  if (geminiModels) {
    console.log('\n📋 Gemini Models Configuration:');
    console.log(`   Primary Chat: ${geminiModels.primary?.chat || 'not set'}`);
    console.log(`   Primary Vision: ${geminiModels.primary?.vision || 'not set'}`);
    console.log(`   Fallback Chat: ${geminiModels.fallback?.chat || 'not set'}`);
    console.log(`   Fallback Vision: ${geminiModels.fallback?.vision || 'not set'}`);
  }

  // Determine effective model selection
  console.log('\n🎯 Effective Model Selection:');
  const effectiveChatModel = envVars.LLM_CHAT_MODEL || geminiModels?.primary?.chat || 'gemini-pro';
  const effectiveVisionModel = envVars.LLM_VISION_MODEL || geminiModels?.primary?.vision || 'gemini-pro-vision';
  const effectiveFallback = envVars.LLM_FALLBACK_MODEL || geminiModels?.fallback?.chat || 'gemini-pro';
  
  console.log(`   Chat Model: ${effectiveChatModel}`);
  console.log(`   Vision Model: ${effectiveVisionModel}`);
  console.log(`   Fallback Model: ${effectiveFallback}`);

  console.log('\n✅ Configuration check complete!');
  console.log('\n💡 If DialogueAgent is not using gemini-2.5-flash, restart the services:');
  console.log('   - Stop all services (Ctrl+C in terminals)');
  console.log('   - Run: pnpm run dev');
}

main();