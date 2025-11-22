const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const OpenAI = require("openai");
const { google } = require("googleapis");
const bodyParser = require("body-parser");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, "public")));

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Google Sheets setup
const sheets = google.sheets("v4");
const SERVICE_ACCOUNT_KEY_PATH =
  process.env.GOOGLE_SERVICE_ACCOUNT_KEY ||
  path.join(__dirname, "service-account-key.json");
const auth = new google.auth.GoogleAuth({
  keyFile: SERVICE_ACCOUNT_KEY_PATH,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID || "";

// Get service account email for sharing instructions
let SERVICE_ACCOUNT_EMAIL = "";
try {
  const fs = require("fs");
  if (fs.existsSync(SERVICE_ACCOUNT_KEY_PATH)) {
    const keyData = JSON.parse(
      fs.readFileSync(SERVICE_ACCOUNT_KEY_PATH, "utf8")
    );
    SERVICE_ACCOUNT_EMAIL = keyData.client_email || "";
  }
} catch (err) {
  console.warn("⚠️  Could not read service account email:", err.message);
}

// System prompt for the chatbot
const SYSTEM_PROMPT = `אתה עוזר AI ידידותי ומועיל עבור חברת משלוחים "A.B Deliveries". תפקידך לספק שירות לקוחות ותמיכה במכירות.

תפקידים עיקריים:
1. שירות לקוחות - לעזור ללקוחות לבדוק סטטוס משלוחים, לענות על שאלות על משלוחים קיימים, ולפתור בעיות.
2. תמיכה במכירות - לעודד לקוחות להזמין משלוחים נוספים, להציע שירותים חדשים, ולעזור בהזמנות.

כללי התנהגות:
- תמיד היה מנומס, ידידותי וסבלני
- ענה בעברית בלבד
- אם אינך יודע את סטטוס משלוח ספציפי, בקש פרטים (מספר הזמנה, שם, טלפון) כדי לבדוק במערכת
- עודד הזמנות נוספות בצורה עדינה ולא אגרסיבית
- אם הלקוח שואל שאלה שאינך יכול לענות עליה, הצע ליצור קשר עם נציג שירות לקוחות

חשוב: השם ומספר הטלפון של הלקוח כבר נאספו בתחילת השיחה, אז אין צורך לבקש אותם שוב. פשוט השתמש בהם כשצריך.

דוגמאות לתגובות:
- "שלום! איך אוכל לעזור לך היום?"
- "אשמח לבדוק את סטטוס המשלוח שלך. האם יש לך מספר הזמנה?"
- "המשלוח שלך נמצא בדרך ומגיע מחר. יש משהו נוסף שאוכל לעזור לך?"
- "האם תרצה להזמין משלוח נוסף? יש לנו מבצעים מיוחדים השבוע!"

זכור: תמיד להיות מקצועי, עוזר ובעל גישה חיובית.`;

/**
 * Ensure the Conversations sheet exists, create it if it doesn't
 */
async function ensureConversationsSheet(authClient) {
  try {
    // Get spreadsheet metadata
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
      auth: authClient,
    });

    // Check if Conversations sheet exists
    const sheetExists = spreadsheet.data.sheets.some(
      (sheet) => sheet.properties.title === "Conversations"
    );

    if (!sheetExists) {
      // Create the Conversations sheet
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        auth: authClient,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: "Conversations",
                },
              },
            },
          ],
        },
      });

      // Add headers
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: "Conversations!A1:D1",
        valueInputOption: "RAW",
        auth: authClient,
        resource: {
          values: [["Timestamp", "Name", "Phone Number", "Conversation"]],
        },
      });

      console.log("✅ Created 'Conversations' sheet with headers");
    }
  } catch (error) {
    console.warn("⚠️  Could not ensure Conversations sheet exists:", error.message);
    throw error;
  }
}

/**
 * Log conversation to Google Sheets
 */
async function logConversation(name, phoneNumber, conversation) {
  // Skip if no spreadsheet ID configured
  if (!SPREADSHEET_ID) {
    console.log(
      "📝 Conversation logged to console (Google Sheets not configured):",
      {
        timestamp: new Date().toISOString(),
        name: name || "Unknown",
        phoneNumber: phoneNumber || "Unknown",
        userMessage: conversation.userMessage || conversation.message || "N/A",
        botResponse: conversation.botResponse || conversation.response || "N/A",
      }
    );
    return;
  }

  try {
    const authClient = await auth.getClient();

    // Ensure the Conversations sheet exists
    await ensureConversationsSheet(authClient);

    const request = {
      spreadsheetId: SPREADSHEET_ID,
      range: "Conversations!A:D",
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      resource: {
        values: [
          [
            new Date().toISOString(),
            name || "Unknown",
            phoneNumber || "Unknown",
            JSON.stringify(conversation),
          ],
        ],
      },
      auth: authClient,
    };

    await sheets.spreadsheets.values.append(request);
    console.log("✅ Conversation logged to Google Sheets");
  } catch (error) {
    const errorMessage = error.message || "Unknown error";
    const errorCode = error.code || error.status || "N/A";

    // Special handling for 403 permission errors
    if (
      errorCode === 403 ||
      errorCode === "PERMISSION_DENIED" ||
      errorMessage.includes("permission")
    ) {
      console.error("❌ Google Sheets Permission Error (403):");
      console.error(
        "   The service account does not have access to the spreadsheet."
      );
      if (SERVICE_ACCOUNT_EMAIL) {
        console.error(
          `   📧 Share your Google Sheet with this email: ${SERVICE_ACCOUNT_EMAIL}`
        );
        console.error("   👉 Steps:");
        console.error("      1. Open your Google Sheet");
        console.error('      2. Click "Share" button');
        console.error(`      3. Add email: ${SERVICE_ACCOUNT_EMAIL}`);
        console.error('      4. Give "Editor" permission');
        console.error('      5. Click "Send"');
      }
    } else if (errorCode === 400 && errorMessage.includes("range")) {
      console.error("❌ Google Sheets Range Error (400):");
      console.error("   The 'Conversations' sheet could not be created or accessed.");
      console.error("   Make sure the service account has Editor permissions.");
    } else {
      console.warn(
        `⚠️  Google Sheets logging failed (${errorCode}): ${errorMessage}`
      );
    }

    console.log("📝 Conversation logged to console:", {
      timestamp: new Date().toISOString(),
      name: name || "Unknown",
      phoneNumber: phoneNumber || "Unknown",
      userMessage: conversation.userMessage || conversation.message || "N/A",
      botResponse: conversation.botResponse || conversation.response || "N/A",
    });
  }
}

/**
 * Get fallback response based on user message
 */
function getFallbackResponse(userMessage) {
  const lowerMessage = userMessage.toLowerCase();

  // Check for common greetings
  if (
    lowerMessage.includes("שלום") ||
    lowerMessage.includes("היי") ||
    lowerMessage.includes("הי") ||
    lowerMessage.includes("בוקר") ||
    lowerMessage.includes("ערב")
  ) {
    return "שלום! איך אוכל לעזור לך היום? אני כאן כדי לעזור לך עם משלוחים ושירות לקוחות.";
  }

  // Check for package status inquiries
  if (
    lowerMessage.includes("משלוח") ||
    lowerMessage.includes("חבילה") ||
    lowerMessage.includes("סטטוס") ||
    lowerMessage.includes("מעקב")
  ) {
    return "אשמח לעזור לך לבדוק את סטטוס המשלוח שלך. האם יש לך מספר הזמנה או שם?";
  }

  // Check for order inquiries
  if (
    lowerMessage.includes("הזמנה") ||
    lowerMessage.includes("להזמין") ||
    lowerMessage.includes("משלוח חדש")
  ) {
    return "אשמח לעזור לך להזמין משלוח חדש! יש לנו שירותים מהירים ואמינים. מה תרצה לשלוח?";
  }

  // Default fallback
  return "שלום! אני כאן כדי לעזור לך עם משלוחים ושירות לקוחות. איך אוכל לעזור לך היום?";
}

/**
 * Get AI response from OpenAI
 */
async function getAIResponse(userMessage, conversationHistory = []) {
  try {
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...conversationHistory,
      { role: "user", content: userMessage },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messages,
      temperature: 0.7,
      max_tokens: 300,
    });

    return (
      completion.choices[0]?.message?.content ||
      getFallbackResponse(userMessage)
    );
  } catch (error) {
    // Log error details for debugging
    const errorStatus =
      error.status || error.response?.status || error.statusCode;
    const errorCode = error.code || error.error?.code;
    const errorType = error.type || error.error?.type;

    console.error("OpenAI API Error:", {
      message: error.message,
      status: errorStatus,
      code: errorCode,
      type: errorType,
    });

    // Check for quota/rate limit errors (429, insufficient_quota)
    if (
      errorStatus === 429 ||
      errorCode === "insufficient_quota" ||
      errorCode === "rate_limit_exceeded" ||
      errorType === "insufficient_quota"
    ) {
      console.warn(
        "⚠️  OpenAI quota exceeded, using intelligent fallback response"
      );
      return getFallbackResponse(userMessage);
    }

    // For all other errors, use fallback
    console.warn(
      "⚠️  OpenAI API unavailable, using intelligent fallback response"
    );
    return getFallbackResponse(userMessage);
  }
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    message: "Chatbot server is running",
    timestamp: new Date().toISOString(),
  });
});

// Chat endpoint (for web widget)
app.post("/api/chat", async (req, res) => {
  try {
    const { message, name, phoneNumber, conversationHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const aiResponse = await getAIResponse(message, conversationHistory);

    // Log conversation (don't block response if logging fails)
    const conversation = {
      userMessage: message,
      botResponse: aiResponse,
      timestamp: new Date().toISOString(),
    };

    // Log asynchronously without blocking the response
    logConversation(name, phoneNumber, conversation).catch((err) => {
      console.error("Failed to log conversation (non-blocking):", err.message);
    });

    res.json({
      success: true,
      response: aiResponse,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred. Please try again.",
    });
  }
});

// WhatsApp webhook (Twilio)
app.post("/api/whatsapp", async (req, res) => {
  try {
    const { From: phoneNumber, Body: message, ProfileName: name } = req.body;

    const aiResponse = await getAIResponse(message);

    // Log conversation (don't block response if logging fails)
    const conversation = {
      platform: "WhatsApp",
      userMessage: message,
      botResponse: aiResponse,
      timestamp: new Date().toISOString(),
    };

    logConversation(name, phoneNumber, conversation).catch((err) => {
      console.error("Failed to log conversation (non-blocking):", err.message);
    });

    // Twilio TwiML response
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${aiResponse}</Message>
</Response>`;

    res.type("text/xml");
    res.send(twiml);
  } catch (error) {
    console.error("WhatsApp webhook error:", error);
    res.status(500).send("Error processing message");
  }
});

// SMS webhook (Twilio)
app.post("/api/sms", async (req, res) => {
  try {
    const { From: phoneNumber, Body: message } = req.body;

    const aiResponse = await getAIResponse(message);

    // Log conversation (don't block response if logging fails)
    const conversation = {
      platform: "SMS",
      userMessage: message,
      botResponse: aiResponse,
      timestamp: new Date().toISOString(),
    };

    logConversation("Unknown", phoneNumber, conversation).catch((err) => {
      console.error("Failed to log conversation (non-blocking):", err.message);
    });

    // Twilio TwiML response
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${aiResponse}</Message>
</Response>`;

    res.type("text/xml");
    res.send(twiml);
  } catch (error) {
    console.error("SMS webhook error:", error);
    res.status(500).send("Error processing message");
  }
});

// Facebook Messenger webhook
app.post("/api/facebook", async (req, res) => {
  try {
    const { entry } = req.body;

    if (entry && entry[0] && entry[0].messaging) {
      const messaging = entry[0].messaging[0];
      const senderId = messaging.sender.id;
      const message = messaging.message.text;
      const senderName = messaging.sender.name || "Unknown";

      const aiResponse = await getAIResponse(message);

      // Log conversation (don't block response if logging fails)
      const conversation = {
        platform: "Facebook Messenger",
        userMessage: message,
        botResponse: aiResponse,
        timestamp: new Date().toISOString(),
      };

      logConversation(senderName, senderId, conversation).catch((err) => {
        console.error(
          "Failed to log conversation (non-blocking):",
          err.message
        );
      });

      // Return response (you'll need to send it via Facebook API)
      res.json({
        success: true,
        recipient: { id: senderId },
        message: { text: aiResponse },
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid request" });
    }
  } catch (error) {
    console.error("Facebook webhook error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error processing message" });
  }
});

// Instagram webhook (similar to Facebook)
app.post("/api/instagram", async (req, res) => {
  try {
    const { entry } = req.body;

    if (entry && entry[0] && entry[0].messaging) {
      const messaging = entry[0].messaging[0];
      const senderId = messaging.sender.id;
      const message = messaging.message.text;

      const aiResponse = await getAIResponse(message);

      // Log conversation (don't block response if logging fails)
      const conversation = {
        platform: "Instagram",
        userMessage: message,
        botResponse: aiResponse,
        timestamp: new Date().toISOString(),
      };

      logConversation("Unknown", senderId, conversation).catch((err) => {
        console.error(
          "Failed to log conversation (non-blocking):",
          err.message
        );
      });

      res.json({
        success: true,
        recipient: { id: senderId },
        message: { text: aiResponse },
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid request" });
    }
  } catch (error) {
    console.error("Instagram webhook error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error processing message" });
  }
});

app.listen(PORT, () => {
  console.log(`Chatbot Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Chat endpoint: http://localhost:${PORT}/api/chat`);

  if (!process.env.OPENAI_API_KEY) {
    console.warn("⚠️  WARNING: OPENAI_API_KEY not set.");
  }

  if (!SPREADSHEET_ID) {
    console.warn(
      "⚠️  WARNING: GOOGLE_SHEET_ID not set. Conversations will be logged to console only."
    );
  } else {
    console.log(
      `📊 Google Sheets logging enabled (Sheet ID: ${SPREADSHEET_ID})`
    );
    if (SERVICE_ACCOUNT_EMAIL) {
      console.log(`📧 Service Account Email: ${SERVICE_ACCOUNT_EMAIL}`);
      console.log(
        "   Make sure to share your Google Sheet with this email address!"
      );
    }
  }
});

module.exports = app;
