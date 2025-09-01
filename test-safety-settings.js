const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');
require('dotenv').config();

// Test prompt similar to what DialogueAgent uses
const testPrompt = `You are a dialogue agent. You must respond with ONLY a JSON object wrapped in ###==BEGIN_JSON==### and ###==END_JSON==### markers.

User message: "Hello, how are you today?"

Respond with this exact JSON structure:
###==BEGIN_JSON==###
{
  "thought_process": "Brief analysis of the user's greeting",
  "response_plan": {
    "decision": "respond_directly",
    "direct_response_text": "Your response to the user"
  },
  "turn_context_package": {
    "user_intent": "greeting",
    "emotional_tone": "friendly"
  }
}
###==END_JSON==###

IMPORTANT: Output ONLY the JSON wrapped in the markers above. No additional text.`;

async function testSafetySettings() {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error('Please set GOOGLE_API_KEY in your .env file');
    return;
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  // Test 1: Restrictive safety settings (current configuration)
  console.log('\n=== TEST 1: RESTRICTIVE SAFETY SETTINGS ===');
  console.log('Safety: BLOCK_MEDIUM_AND_ABOVE for all categories\n');
  
  try {
    const restrictiveModel = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
      ],
    });

    const restrictiveResult = await restrictiveModel.generateContent(testPrompt);
    const restrictiveResponse = restrictiveResult.response;
    
    console.log('Raw Response:');
    console.log(restrictiveResponse.text());
    console.log('\nFinish Reason:', restrictiveResponse.candidates?.[0]?.finishReason);
    console.log('Safety Ratings:', JSON.stringify(restrictiveResponse.candidates?.[0]?.safetyRatings, null, 2));
    
  } catch (error) {
    console.error('Error with restrictive settings:', error.message);
  }

  // Test 2: Permissive safety settings (proposed fix)
  console.log('\n\n=== TEST 2: PERMISSIVE SAFETY SETTINGS ===');
  console.log('Safety: BLOCK_ONLY_HIGH for all categories\n');
  
  try {
    const permissiveModel = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
        },
      ],
    });

    const permissiveResult = await permissiveModel.generateContent(testPrompt);
    const permissiveResponse = permissiveResult.response;
    
    console.log('Raw Response:');
    console.log(permissiveResponse.text());
    console.log('\nFinish Reason:', permissiveResponse.candidates?.[0]?.finishReason);
    console.log('Safety Ratings:', JSON.stringify(permissiveResponse.candidates?.[0]?.safetyRatings, null, 2));
    
  } catch (error) {
    console.error('Error with permissive settings:', error.message);
  }

  // Test 3: Even more permissive (BLOCK_NONE for comparison)
  console.log('\n\n=== TEST 3: MINIMAL SAFETY SETTINGS ===');
  console.log('Safety: BLOCK_NONE for all categories\n');
  
  try {
    const minimalModel = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
      ],
    });

    const minimalResult = await minimalModel.generateContent(testPrompt);
    const minimalResponse = minimalResult.response;
    
    console.log('Raw Response:');
    console.log(minimalResponse.text());
    console.log('\nFinish Reason:', minimalResponse.candidates?.[0]?.finishReason);
    console.log('Safety Ratings:', JSON.stringify(minimalResponse.candidates?.[0]?.safetyRatings, null, 2));
    
  } catch (error) {
    console.error('Error with minimal settings:', error.message);
  }
}

// Run the test
testSafetySettings().catch(console.error);