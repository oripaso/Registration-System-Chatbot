# Quick Setup Guide

Follow these steps to get the entire system running locally.

## Step 1: Install Prerequisites

```bash
# Install Node.js (v16+)
# Download from https://nodejs.org/

# Install Python (v3.8+)
# Download from https://www.python.org/

# Install MongoDB
# Option A: Local installation
# Download from https://www.mongodb.com/try/download/community

# Option B: MongoDB Atlas (Cloud - Recommended)
# Sign up at https://www.mongodb.com/cloud/atlas
```

## Step 2: Clone and Setup

```bash
# Navigate to project directory
cd HomeTestElysian

# Setup Mobile App
cd mobile
npm install
cd ..

# Setup Web App
cd web
npm install
cd ..

# Setup Python Server
cd server
pip install -r requirements.txt
cd ..

# Setup OpenAI Server
cd openai-server
npm install
cd ..

# Setup Chatbot
cd chatbot
npm install
cd ..
```

## Step 3: Configure Environment Variables

### Python Server
```bash
cd server
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/
DB_NAME=registration_db
OPENAI_SERVER_URL=http://localhost:3001
PORT=5001
EOF
cd ..
```

### OpenAI Server
```bash
cd openai-server
cat > .env << EOF
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
EOF
cd ..
```

**Get OpenAI API Key:**
1. Go to https://platform.openai.com
2. Sign up/Login
3. Go to API Keys section
4. Create new secret key
5. Copy and paste in `.env` file

### Chatbot (Optional - for Google Sheets logging)
```bash
cd chatbot
cat > .env << EOF
OPENAI_API_KEY=your_openai_api_key_here
PORT=3002
GOOGLE_SHEET_ID=
GOOGLE_SERVICE_ACCOUNT_KEY=./service-account-key.json
EOF
cd ..
```

## Step 4: Start MongoDB

**Local MongoDB:**
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
# Start MongoDB service from Services
```

**MongoDB Atlas:**
- No local setup needed
- Update `MONGODB_URI` in server/.env with your Atlas connection string

## Step 5: Start All Servers

Open 4 terminal windows:

**Terminal 1 - Python Server:**
```bash
cd server
python app.py
# Should see: Running on http://0.0.0.0:5001
```

**Terminal 2 - OpenAI Server:**
```bash
cd openai-server
npm start
# Should see: OpenAI Server running on port 3001
```

**Terminal 3 - Web App:**
```bash
cd web
npm start
# Should open browser at http://localhost:3000
```

**Terminal 4 - Chatbot (Optional):**
```bash
cd chatbot
npm start
# Should see: Chatbot Server running on port 3002
```

## Step 6: Test the System

### Test Registration:
1. Open http://localhost:3000 in browser
2. Fill in registration form:
   - Name: Test User
   - Email: test@example.com
   - Password: test123
   - Confirm Password: test123
3. Click "Register"
4. You should see a Toast message with an AI-generated welcome message

### Test Chatbot:
1. Open `chatbot/public/index.html` in browser
2. Click the chat button (bottom left)
3. Type a message in Hebrew: "שלום, מה סטטוס המשלוח שלי?"
4. Chatbot should respond in Hebrew

### Test Mobile App:
```bash
cd mobile
npm start
# Follow prompts to open on iOS simulator or Android emulator
```

## Step 7: Verify Database

Check MongoDB to see registered users:
```bash
# If using local MongoDB
mongo
use registration_db
db.users.find().pretty()
```

## Troubleshooting

### Port Already in Use
If a port is already in use, either:
1. Stop the service using that port
2. Change the PORT in the respective .env file

### MongoDB Connection Error
- Verify MongoDB is running: `mongosh` or `mongo`
- Check connection string in .env
- For Atlas: Verify IP whitelist includes your IP

### OpenAI API Error
- Verify API key is correct
- Check you have credits in your OpenAI account
- Ensure internet connection is working

### Module Not Found Errors
- Run `npm install` or `pip install -r requirements.txt` again
- Delete `node_modules` and reinstall if needed

## Next Steps

- Deploy to Azure (see `server/azure-deploy.md`)
- Configure WhatsApp/SMS integration (Twilio)
- Set up Facebook/Instagram webhooks
- Configure Google Sheets for conversation logging

