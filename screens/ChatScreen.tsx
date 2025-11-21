import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, 
  Dimensions, Alert 
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';

const { width } = Dimensions.get('window');

type Message = {
  id: number;
  text: string;
  sender: 'user' | 'bot';
};

type ChatSession = {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
};

export default function ChatScreen({ navigation }: any) {
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: '1',
      title: 'New Chat',
      messages: [],
      timestamp: new Date()
    }
  ]);
  const [currentSessionId, setCurrentSessionId] = useState('1');
  const [inputText, setInputText] = useState('');
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  const createNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      timestamp: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setSidebarVisible(false);
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = { 
      text: inputText, 
      sender: 'user', 
      id: Date.now() 
    };

    // Update session with user message
    setSessions(prev => prev.map(session => 
      session.id === currentSessionId 
        ? { 
            ...session, 
            messages: [...session.messages, userMessage],
            title: session.messages.length === 0 ? inputText.slice(0, 30) + '...' : session.title
          }
        : session
    ));
    
    setInputText('');

    // Simulate bot response
    setTimeout(() => {
      const botResponse: Message = { 
        text: "This is a placeholder response. We'll integrate wisdom data soon.", 
        sender: 'bot', 
        id: Date.now() + 1 
      };
      
      setSessions(prev => prev.map(session => 
        session.id === currentSessionId 
          ? { ...session, messages: [...session.messages, botResponse] }
          : session
      ));
    }, 1000);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.navigate('Auth');
    } catch (error) {
      Alert.alert('Error', 'Failed to logout');
    }
  };

  return (
    <View style={styles.container}>
      {/* Sidebar */}
      {sidebarVisible && (
        <View style={styles.sidebar}>
          <TouchableOpacity style={styles.newChatButton} onPress={createNewChat}>
            <Text style={styles.newChatText}>+ New Chat</Text>
          </TouchableOpacity>
          
          <FlatList
            data={sessions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[
                  styles.chatItem,
                  currentSessionId === item.id && styles.selectedChatItem
                ]}
                onPress={() => {
                  setCurrentSessionId(item.id);
                  setSidebarVisible(false);
                }}
              >
                <Text style={styles.chatTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.chatTime}>
                  {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </TouchableOpacity>
            )}
            style={styles.chatList}
          />

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Chat Area */}
      <View style={styles.mainContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSidebarVisible(!sidebarVisible)}>
            <Text style={styles.menuButton}>☰</Text>
          </TouchableOpacity>
          <Text style={styles.welcome}>Wisdom Bot</Text>
          <TouchableOpacity onPress={createNewChat}>
            <Text style={styles.plusButton}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          data={currentSession?.messages || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={[
              styles.messageBubble,
              item.sender === 'user' ? styles.userBubble : styles.botBubble
            ]}>
              <Text style={styles.messageText}>{item.text}</Text>
            </View>
          )}
          style={styles.messagesList}
        />

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask your question..."
            multiline
          />
          <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: width * 0.7,
    backgroundColor: '#202123',
    padding: 10,
  },
  mainContent: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: 'white',
  },
  menuButton: {
    fontSize: 20,
    color: '#10a37f',
  },
  plusButton: {
    fontSize: 24,
    color: '#10a37f',
    fontWeight: 'bold',
  },
  welcome: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  newChatButton: {
    backgroundColor: '#10a37f',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  newChatText: {
    color: 'white',
    fontWeight: 'bold',
  },
  chatList: {
    flex: 1,
  },
  chatItem: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    backgroundColor: '#2d2d2d',
  },
  selectedChatItem: {
    backgroundColor: '#343541',
    borderLeftWidth: 3,
    borderLeftColor: '#10a37f',
  },
  chatTitle: {
    color: 'white',
    fontSize: 14,
    marginBottom: 4,
  },
  chatTime: {
    color: '#888',
    fontSize: 12,
  },
  logoutButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#444',
    marginTop: 10,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
  messagesList: {
    flex: 1,
    padding: 16,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    maxWidth: '80%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#10a37f',
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#f1f1f1',
  },
  messageText: {
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    padding: 10,
    backgroundColor: 'white',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#10a37f',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
