import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "./ChatbotScreen.css";

const CHATBOT_API_URL =
  process.env.REACT_APP_CHATBOT_API_URL || "http://localhost:3002/api/chat";

const ChatbotScreen = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      text: "שלום! אני כאן כדי לעזור לך עם משלוחים ושירות לקוחות. איך אוכל לעזור לך היום?",
      type: "bot",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);
  const hasPromptedRef = useRef(false); // Prevent double execution in Strict Mode

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Get user info from localStorage (set during registration)
  useEffect(() => {
    // Prevent double execution in Strict Mode
    if (hasPromptedRef.current) return;
    hasPromptedRef.current = true;

    // Check if we already have chatbot user info
    const chatbotUserName = localStorage.getItem("chatbot_user_name");
    const chatbotUserPhone = localStorage.getItem("chatbot_user_phone");

    // If we already have both, don't prompt
    if (chatbotUserName && chatbotUserPhone) {
      return;
    }

    // Get name from registration (if available)
    const userName = localStorage.getItem("user_name");

    // Use name from registration if available
    if (userName && !chatbotUserName) {
      localStorage.setItem("chatbot_user_name", userName);
    }

    // Only prompt for phone if missing (name is already from registration)
    if (!chatbotUserPhone) {
      const phone = prompt("מה מספר הטלפון שלך? (אופציונלי)") || "";
      if (phone) {
        localStorage.setItem("chatbot_user_phone", phone);
      }
    }

    // Only prompt for name if we don't have it from registration
    if (!chatbotUserName && !userName) {
      const name = prompt("מה שמך? (אופציונלי)") || "";
      if (name) {
        localStorage.setItem("chatbot_user_name", name);
      }
    }
  }, []);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage("");

    // Add user message to UI
    const newUserMessage = { text: userMessage, type: "user" };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const userName =
        localStorage.getItem("chatbot_user_name") ||
        localStorage.getItem("user_name") ||
        "";
      const userPhone =
        localStorage.getItem("chatbot_user_phone") ||
        localStorage.getItem("user_phone") ||
        "";

      const response = await fetch(CHATBOT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          name: userName,
          phoneNumber: userPhone,
          conversationHistory: conversationHistory,
        }),
      });

      const data = await response.json();
      setIsLoading(false);

      if (data.success) {
        const botMessage = { text: data.response, type: "bot" };
        setMessages((prev) => [...prev, botMessage]);

        // Update conversation history
        setConversationHistory((prev) => {
          const updated = [
            ...prev,
            { role: "user", content: userMessage },
            { role: "assistant", content: data.response },
          ];
          // Keep only last 10 messages
          return updated.slice(-20);
        });
      } else {
        setMessages((prev) => [
          ...prev,
          {
            text: "מצטער, יש בעיה טכנית. אנא נסה שוב מאוחר יותר.",
            type: "bot",
          },
        ]);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          text: "מצטער, יש בעיה בחיבור. אנא נסה שוב מאוחר יותר.",
          type: "bot",
        },
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chatbot-screen">
      <div className="chatbot-header">
        <button className="back-button" onClick={() => navigate("/")}>
          <FaArrowLeft /> חזרה
        </button>
        <h2>A.B Deliveries - צ'אטבוט</h2>
      </div>

      <div className="chatbot-messages-container">
        {messages.map((msg, index) => (
          <div key={index} className={`chatbot-message ${msg.type}-message`}>
            <div className="message-content">{msg.text}</div>
          </div>
        ))}
        {isLoading && (
          <div className="chatbot-message bot-message typing-indicator">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chatbot-input-container">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="הקלד הודעה..."
          className="chatbot-input"
          dir="rtl"
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !inputMessage.trim()}
          className="send-button"
        >
          שלח
        </button>
      </div>
    </div>
  );
};

export default ChatbotScreen;
