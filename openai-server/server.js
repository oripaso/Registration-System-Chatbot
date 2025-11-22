const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Welcome message prompts (random selection)
const welcomePrompts = [
  "Generate a warm, friendly welcome message for a new user who just registered. Keep it under 50 words and make it personal and encouraging.",
  "Create a short, enthusiastic welcome message for someone who just signed up. Make it feel genuine and welcoming, under 50 words.",
  "Write a brief, cheerful welcome message for a new registration. Include excitement about their journey ahead, keep it under 50 words.",
  "Generate a welcoming message for a new user registration. Make it feel personal and make them excited about what's to come, under 50 words.",
  "Create a friendly welcome message for someone who just registered. Make it warm, genuine, and encouraging, under 50 words.",
];

/**
 * Get a random welcome message from ChatGPT
 */
async function getWelcomeMessage() {
  try {
    // Select a random prompt
    const randomPrompt = welcomePrompts[Math.floor(Math.random() * welcomePrompts.length)];
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a friendly assistant that creates warm, welcoming messages for new users. Keep responses concise, under 50 words, and make them feel personal and encouraging."
        },
        {
          role: "user",
          content: randomPrompt
        }
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    const message = completion.choices[0]?.message?.content?.trim();
    return message || "Welcome! We're thrilled to have you join us. Get ready for an amazing journey ahead!";
  } catch (error) {
    // Log only essential error info
    const errorStatus = error.status || error.response?.status || 0;
    const errorCode = error.code || error.error?.code || 'unknown';
    
    if (errorStatus === 429 || errorCode === 'insufficient_quota') {
      console.warn('⚠️  OpenAI quota exceeded, using fallback welcome message');
    } else {
      console.warn('⚠️  OpenAI API unavailable, using fallback welcome message');
    }
    
    // Fallback messages if API fails
    const fallbackMessages = [
      "Welcome! We're thrilled to have you join us. Get ready for an amazing journey ahead!",
      "Hello and welcome! Your account has been created successfully. We're excited to have you on board!",
      "Welcome aboard! We're so glad you're here. Get ready to explore amazing features and possibilities!",
      "Hello! Your registration is complete. We're excited to have you join our community. Let's get started!",
      "Welcome! Your account is all set up. We're delighted to have you with us. Enjoy your journey!",
    ];
    return fallbackMessages[Math.floor(Math.random() * fallbackMessages.length)];
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    message: 'OpenAI server is running',
    timestamp: new Date().toISOString()
  });
});

// Welcome message endpoint
app.get('/api/welcome-message', async (req, res) => {
  try {
    const message = await getWelcomeMessage();
    res.json({
      success: true,
      message: message,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error generating welcome message:', error);
    res.status(500).json({
      success: false,
      message: "Welcome! Your account has been created successfully.",
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`OpenAI Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Welcome message: http://localhost:${PORT}/api/welcome-message`);
  
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️  WARNING: OPENAI_API_KEY not set. API will use fallback messages.');
  }
});

module.exports = app;

