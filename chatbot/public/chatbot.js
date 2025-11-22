const CHATBOT_API_URL = process.env.CHATBOT_API_URL || 'http://localhost:3002/api/chat';

let conversationHistory = [];
let userName = '';
let userPhone = '';

// Initialize chatbot
document.addEventListener('DOMContentLoaded', () => {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotContainer = document.getElementById('chatbotContainer');
    const closeBtn = document.getElementById('closeBtn');
    const sendBtn = document.getElementById('sendBtn');
    const chatbotInput = document.getElementById('chatbotInput');

    // Toggle chatbot visibility
    chatbotToggle.addEventListener('click', () => {
        chatbotContainer.classList.add('active');
        chatbotInput.focus();
    });

    closeBtn.addEventListener('click', () => {
        chatbotContainer.classList.remove('active');
    });

    // Send message on button click
    sendBtn.addEventListener('click', sendMessage);

    // Send message on Enter key
    chatbotInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Try to get user info from localStorage or prompt
    const storedName = localStorage.getItem('chatbot_user_name');
    const storedPhone = localStorage.getItem('chatbot_user_phone');
    
    if (storedName && storedPhone) {
        userName = storedName;
        userPhone = storedPhone;
    } else {
        // Prompt for user info on first use (prompts remain in Hebrew as they are user-facing)
        setTimeout(() => {
            const name = prompt('מה שמך? (אופציונלי)');
            const phone = prompt('מה מספר הטלפון שלך? (אופציונלי)');
            if (name) {
                userName = name;
                localStorage.setItem('chatbot_user_name', name);
            }
            if (phone) {
                userPhone = phone;
                localStorage.setItem('chatbot_user_phone', phone);
            }
        }, 1000);
    }
});

async function sendMessage() {
    const input = document.getElementById('chatbotInput');
    const message = input.value.trim();

    if (!message) return;

    // Add user message to UI
    addMessage(message, 'user');
    input.value = '';

    // Show typing indicator
    const typingIndicator = showTypingIndicator();

    try {
        // Send to API
        const response = await fetch(CHATBOT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                name: userName,
                phoneNumber: userPhone,
                conversationHistory: conversationHistory
            }),
        });

        const data = await response.json();

        // Remove typing indicator
        removeTypingIndicator(typingIndicator);

        if (data.success) {
            // Add bot response to UI
            addMessage(data.response, 'bot');
            
            // Update conversation history
            conversationHistory.push(
                { role: 'user', content: message },
                { role: 'assistant', content: data.response }
            );

            // Keep only last 10 messages in history
            if (conversationHistory.length > 20) {
                conversationHistory = conversationHistory.slice(-20);
            }
        } else {
            addMessage('מצטער, יש בעיה טכנית. אנא נסה שוב מאוחר יותר.', 'bot');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        removeTypingIndicator(typingIndicator);
        addMessage('מצטער, יש בעיה בחיבור. אנא נסה שוב מאוחר יותר.', 'bot');
    }
}

function addMessage(text, type) {
    const messagesContainer = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;

    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatbotMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = '<span></span><span></span><span></span>';
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return typingDiv;
}

function removeTypingIndicator(indicator) {
    if (indicator && indicator.parentNode) {
        indicator.parentNode.removeChild(indicator);
    }
}

// Export for embedding in other pages
if (typeof window !== 'undefined') {
    window.initChatbot = function(apiUrl) {
        if (apiUrl) {
            window.CHATBOT_API_URL = apiUrl;
        }
    };
}

