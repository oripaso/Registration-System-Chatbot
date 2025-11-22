# Registration System & AI Chatbot - A.B Deliveries

A comprehensive registration system with AI-powered chatbot for A.B Deliveries, featuring mobile and web interfaces, cloud-ready backend, and multi-platform chatbot support.

## 🚀 Features

- **Mobile Registration**: React Native app for iOS and Android
- **Web Registration**: Responsive React web application
- **Backend API**: Python Flask server with MongoDB (Azure-ready)
- **AI Welcome Messages**: NodeJS server integrating OpenAI ChatGPT for personalized welcome messages
- **Automatic Navigation**: After registration, users are automatically redirected to the chatbot
- **AI Chatbot**: Hebrew-speaking chatbot for customer service and sales support
- **Multi-Platform Chatbot**: Supports WhatsApp, SMS, Instagram, Facebook, and Web widget
- **Conversation Logging**: All chatbot conversations logged to Google Sheets

## 📁 Project Structure

```
HomeTestElysian/
├── mobile/              # React Native mobile app
│   ├── src/
│   │   ├── screens/    # Registration screen
│   │   └── services/    # API services
│   └── package.json
├── web/                 # React web application
│   ├── src/
│   │   ├── components/ # Registration component
│   │   └── services/    # API services
│   └── package.json
├── server/              # Python Flask server
│   ├── app.py          # Main server file
│   ├── requirements.txt
│   └── azure-deploy.md # Azure deployment guide
├── openai-server/       # NodeJS OpenAI integration
│   ├── server.js
│   └── package.json
├── chatbot/            # AI Chatbot implementation
│   ├── server.js       # Chatbot server
│   ├── public/         # Web widget files
│   └── CHATBOT_PROMPT.md # Prompt documentation
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **MongoDB** (local installation or MongoDB Atlas account)
- **React Native CLI** (for mobile development)
- **OpenAI API Key** (for AI features)
- **Google Cloud Account** (for Sheets logging - optional)
- **Azure Account** (for deployment - optional)

### 1. Mobile App Setup

```bash
cd mobile
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..
npm run ios

# For Android
npm run android

# For web preview
npm run web
```

**Environment Configuration:**
- Update `src/services/api.js` with your server URL
- Default: `http://localhost:5001/api` (development)
- Production: Update to your Azure server URL

### 2. Web App Setup

```bash
cd web
npm install
npm start
```

The app will open at `http://localhost:3000`

**Environment Configuration:**
Create `.env` file:
```
REACT_APP_API_URL=http://localhost:5001/api
```

### 3. Python Server Setup

```bash
cd server
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB connection string

python app.py
```

Server runs on `http://localhost:5001`

**Environment Variables (.env):**
```env
MONGODB_URI=mongodb://localhost:27017/
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority

DB_NAME=registration_db
OPENAI_SERVER_URL=http://localhost:3001
PORT=5001
```

### 4. NodeJS OpenAI Server Setup

```bash
cd openai-server
npm install

# Create .env file
echo "OPENAI_API_KEY=your_openai_api_key_here" > .env
echo "PORT=3001" >> .env

npm start
```

Server runs on `http://localhost:3001`

**Get OpenAI API Key:**
1. Sign up at https://platform.openai.com
2. Navigate to API Keys section
3. Create a new secret key
4. Add it to `.env` file

### 5. Chatbot Setup

```bash
cd chatbot
npm install

# Create .env file
echo "OPENAI_API_KEY=your_openai_api_key_here" > .env
echo "PORT=3002" >> .env
echo "GOOGLE_SHEET_ID=your_google_sheet_id" >> .env
echo "GOOGLE_SERVICE_ACCOUNT_KEY=./service-account-key.json" >> .env

npm start
```

**Google Sheets Setup (Optional):**
1. Create a Google Cloud Project
2. Enable Google Sheets API
3. Create a Service Account
4. Download JSON key file as `service-account-key.json`
5. Create a Google Sheet and share it with the service account email
6. Copy the Sheet ID from the URL

**Embedding Chatbot Widget:**
Add to any HTML page:
```html
<link rel="stylesheet" href="http://localhost:3002/public/chatbot.css">
<script src="http://localhost:3002/public/chatbot.js"></script>
<script>
  window.initChatbot('http://localhost:3002/api/chat');
</script>
```

## 📡 API Endpoints

### Registration API (Python Server)

- **POST** `/api/register` - Register a new user
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
  Response includes welcome message from OpenAI

- **GET** `/api/health` - Health check endpoint
- **GET** `/api/users` - Get all users (admin/testing)

### OpenAI Server API

- **GET** `/api/welcome-message` - Get random welcome message from ChatGPT
- **GET** `/api/health` - Health check

### Chatbot API

- **POST** `/api/chat` - Send message to chatbot
  ```json
  {
    "message": "מה סטטוס המשלוח שלי?",
    "name": "John Doe",
    "phoneNumber": "+1234567890",
    "conversationHistory": []
  }
  ```

- **POST** `/api/whatsapp` - WhatsApp webhook (Twilio)
- **POST** `/api/sms` - SMS webhook (Twilio)
- **POST** `/api/facebook` - Facebook Messenger webhook
- **POST** `/api/instagram` - Instagram webhook

## 🤖 Chatbot Features

### Capabilities
- **Customer Service**: Package status inquiries, order tracking, problem resolution
- **Sales Support**: Encourages additional orders, suggests new services
- **Hebrew Language**: Fully Hebrew-speaking AI assistant
- **Multi-Platform**: Works on WhatsApp, SMS, Instagram, Facebook, and Web

### Conversation Logging
All conversations are logged with:
- Timestamp
- Caller's name
- Phone number
- Full conversation details
- Platform information

See `chatbot/CHATBOT_PROMPT.md` for the complete AI prompt used.

## ☁️ Azure Deployment

### Python Server Deployment

1. **Create Azure Web App:**
   ```bash
   az webapp create --resource-group <rg-name> --plan <plan-name> --name <app-name> --runtime "PYTHON|3.11"
   ```

2. **Configure Environment Variables:**
   ```bash
   az webapp config appsettings set --resource-group <rg-name> --name <app-name> --settings \
     MONGODB_URI="<mongodb-connection-string>" \
     DB_NAME="registration_db" \
     OPENAI_SERVER_URL="<openai-server-url>" \
     PORT=8000
   ```

3. **Deploy:**
   ```bash
   az webapp up --resource-group <rg-name> --name <app-name>
   ```

See `server/azure-deploy.md` for detailed instructions.

### NodeJS Servers Deployment

Deploy OpenAI server and Chatbot server to Azure App Service or Azure Container Instances.

## 🧪 Testing

### Test Registration Flow

1. Start all servers:
   ```bash
   # Terminal 1 - Python server
   cd server && python app.py
   
   # Terminal 2 - OpenAI server
   cd openai-server && npm start
   
   # Terminal 3 - Web app
   cd web && npm start
   ```

2. Open browser to `http://localhost:3000`
3. Fill registration form
4. Submit and verify Toast message with AI-generated welcome text

### Test Chatbot

1. Start chatbot server:
   ```bash
   cd chatbot && npm start
   ```

2. Open `chatbot/public/index.html` in browser
3. Send messages in Hebrew
4. Verify responses and Google Sheets logging

## 📝 Environment Variables Summary

### Server (.env)
- `MONGODB_URI` - MongoDB connection string
- `DB_NAME` - Database name
- `OPENAI_SERVER_URL` - OpenAI server URL
- `PORT` - Server port

### OpenAI Server (.env)
- `OPENAI_API_KEY` - OpenAI API key
- `PORT` - Server port

### Chatbot (.env)
- `OPENAI_API_KEY` - OpenAI API key
- `PORT` - Server port
- `GOOGLE_SHEET_ID` - Google Sheet ID for logging
- `GOOGLE_SERVICE_ACCOUNT_KEY` - Path to service account JSON

## 🔒 Security Notes

- Never commit `.env` files or API keys to version control
- Use environment variables for all sensitive data
- Implement rate limiting in production
- Use HTTPS in production
- Validate and sanitize all user inputs
- Use bcrypt for password hashing (already implemented)

## 📚 Additional Documentation

- **Chatbot Prompt**: See `chatbot/CHATBOT_PROMPT.md`
- **Azure Deployment**: See `server/azure-deploy.md`
- **Setup Guide**: See `SETUP_GUIDE.md`
- **Project Summary**: See `PROJECT_SUMMARY.md`
- **Verification Checklist**: See `VERIFICATION_CHECKLIST.md`
- **API Documentation**: See inline comments in server files

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running locally or Atlas connection string is correct
- Check firewall settings for Atlas
- Ensure IP whitelist includes your server IP

### OpenAI API Errors
- Verify API key is correct and has credits
- Check API rate limits
- Ensure internet connection is available

### Chatbot Not Responding
- Verify OpenAI API key is set
- Check server logs for errors
- Ensure conversation history format is correct

## 📧 Support

For issues or questions, please contact the development team.

## 📄 License

This project is proprietary and confidential.

---

**Project Status**: ✅ Complete and Ready for Deployment

**Last Updated**: 2024

