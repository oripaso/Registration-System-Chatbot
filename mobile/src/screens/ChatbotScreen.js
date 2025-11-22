import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHATBOT_API_URL = __DEV__ 
  ? 'http://localhost:3002/api/chat' 
  : 'https://your-chatbot-server.com/api/chat';

const ChatbotScreen = ({ navigation }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [awaitingName, setAwaitingName] = useState(false);
  const [awaitingPhone, setAwaitingPhone] = useState(false);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    // Check if we have name and phone, if not request them
    const initializeChat = async () => {
      const userName = await AsyncStorage.getItem('user_name');
      const userPhone = await AsyncStorage.getItem('user_phone');
      
      if (!userName && !userPhone) {
        // Start by asking for name
        setMessages([{
          text: 'שלום! אני כאן כדי לעזור לך עם משלוחים ושירות לקוחות. לפני שנתחיל, אשמח לדעת מה שמך?',
          type: 'bot'
        }]);
        setAwaitingName(true);
      } else if (!userName) {
        setMessages([{
          text: 'שלום! אשמח לדעת מה שמך?',
          type: 'bot'
        }]);
        setAwaitingName(true);
      } else if (!userPhone) {
        setMessages([{
          text: `שלום ${userName}! אשמח לדעת מה מספר הטלפון שלך?`,
          type: 'bot'
        }]);
        setAwaitingPhone(true);
      } else {
        // We have both, start normal conversation
        setMessages([{
          text: `שלום ${userName}! אני כאן כדי לעזור לך עם משלוחים ושירות לקוחות. איך אוכל לעזור לך היום?`,
          type: 'bot'
        }]);
      }
    };
    
    initializeChat();
  }, []);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to UI
    const newUserMessage = { text: userMessage, type: 'user' };
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      // Handle name collection
      if (awaitingName) {
        const name = userMessage.trim();
        if (name.length > 0) {
          await AsyncStorage.setItem('user_name', name);
          setAwaitingName(false);
          
          // Save name to Google Sheets via server
          try {
            const userPhone = await AsyncStorage.getItem('user_phone') || '';
            await fetch(CHATBOT_API_URL, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                message: `שם: ${name}`,
                name: name,
                phoneNumber: userPhone,
                conversationHistory: []
              }),
            });
          } catch (error) {
            console.error('Error saving name to server:', error);
          }
          
          // Check if we need phone number
          const userPhone = await AsyncStorage.getItem('user_phone');
          if (!userPhone) {
            setIsLoading(false);
            setMessages(prev => [...prev, {
              text: `תודה ${name}! עכשיו אשמח לדעת מה מספר הטלפון שלך?`,
              type: 'bot'
            }]);
            setAwaitingPhone(true);
            return;
          } else {
            // We have both, continue with normal conversation
            setIsLoading(false);
            setMessages(prev => [...prev, {
              text: `תודה ${name}! איך אוכל לעזור לך היום?`,
              type: 'bot'
            }]);
            return;
          }
        }
      }

      // Handle phone collection
      if (awaitingPhone) {
        // Extract phone number (remove spaces, dashes, etc.)
        const phone = userMessage.replace(/[\s\-\(\)]/g, '');
        if (phone.length >= 9) {
          await AsyncStorage.setItem('user_phone', phone);
          setAwaitingPhone(false);
          const userName = await AsyncStorage.getItem('user_name') || '';
          
          // Save phone number to Google Sheets via server
          try {
            await fetch(CHATBOT_API_URL, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                message: `מספר טלפון: ${phone}`,
                name: userName,
                phoneNumber: phone,
                conversationHistory: []
              }),
            });
          } catch (error) {
            console.error('Error saving phone to server:', error);
          }
          
          setIsLoading(false);
          setMessages(prev => [...prev, {
            text: `תודה! עכשיו איך אוכל לעזור לך ${userName}?`,
            type: 'bot'
          }]);
          return;
        } else {
          setIsLoading(false);
          setMessages(prev => [...prev, {
            text: 'אנא הזן מספר טלפון תקין (לפחות 9 ספרות).',
            type: 'bot'
          }]);
          return;
        }
      }

      // Normal conversation flow
      const userName = await AsyncStorage.getItem('user_name') || '';
      const userPhone = await AsyncStorage.getItem('user_phone') || '';

      const response = await fetch(CHATBOT_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          name: userName,
          phoneNumber: userPhone,
          conversationHistory: conversationHistory
        }),
      });

      const data = await response.json();
      setIsLoading(false);

      if (data.success) {
        const botMessage = { text: data.response, type: 'bot' };
        setMessages(prev => [...prev, botMessage]);
        
        // Update conversation history
        setConversationHistory(prev => {
          const updated = [
            ...prev,
            { role: 'user', content: userMessage },
            { role: 'assistant', content: data.response }
          ];
          return updated.slice(-20);
        });
      } else {
        setMessages(prev => [...prev, {
          text: 'מצטער, יש בעיה טכנית. אנא נסה שוב מאוחר יותר.',
          type: 'bot'
        }]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setIsLoading(false);
      setMessages(prev => [...prev, {
        text: 'מצטער, יש בעיה בחיבור. אנא נסה שוב מאוחר יותר.',
        type: 'bot'
      }]);
    }
  };

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-right" size={24} color="#667eea" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>A.B Deliveries - צ'אטבוט</Text>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, index) => (
            <View
              key={index}
              style={[
                styles.message,
                msg.type === 'user' ? styles.userMessage : styles.botMessage
              ]}
            >
              <View
                style={[
                  styles.messageContent,
                  msg.type === 'user' ? styles.userMessageContent : styles.botMessageContent
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    msg.type === 'user' && styles.userMessageText
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            </View>
          ))}
          {isLoading && (
            <View style={[styles.message, styles.botMessage]}>
              <View style={styles.typingIndicator}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, styles.typingDotDelay1]} />
                <View style={[styles.typingDot, styles.typingDotDelay2]} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputMessage}
            onChangeText={setInputMessage}
            placeholder="הקלד הודעה..."
            placeholderTextColor="#999"
            multiline
            textAlignRight
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={sendMessage}
            disabled={isLoading || !inputMessage.trim()}
            style={[
              styles.sendButton,
              (!inputMessage.trim() || isLoading) && styles.sendButtonDisabled
            ]}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Icon name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  message: {
    marginBottom: 12,
    maxWidth: '75%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  botMessage: {
    alignSelf: 'flex-start',
  },
  messageContent: {
    padding: 12,
    borderRadius: 16,
  },
  userMessageContent: {
    backgroundColor: '#667eea',
    borderBottomRightRadius: 4,
  },
  botMessageContent: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
  },
  userMessageText: {
    color: '#fff',
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 4,
    padding: 12,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#999',
  },
  typingDotDelay1: {
    animationDelay: '0.2s',
  },
  typingDotDelay2: {
    animationDelay: '0.4s',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 14,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default ChatbotScreen;

