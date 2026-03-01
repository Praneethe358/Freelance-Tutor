import { useState, useRef, useEffect } from "react";

const formatReply = (text) => {
  if (!text) return [];

  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} style={{ color: "#8B6F47", display: "block", marginTop: "12px", marginBottom: "6px", fontSize: "15px" }}>
          {part.replace(/\*\*/g, "")}
        </strong>
      );
    }

    const lines = part.split(/(\d+\.\s)/g).filter(Boolean);

    return lines.map((line, lineIdx) => {
      if (/^\d+\.\s$/.test(line)) {
        return null;
      }

      if (lines[lineIdx - 1] && /^\d+\.\s$/.test(lines[lineIdx - 1])) {
        return (
          <div key={`${idx}-${lineIdx}`} style={{ marginLeft: "20px", marginBottom: "8px", color: "#333" }}>
            <span style={{ color: "#8B6F47", fontWeight: "600" }}>{lines[lineIdx - 1]}</span>
            {line.trim()}
          </div>
        );
      }

      if (line.trim()) {
        return (
          <p key={`${idx}-${lineIdx}`} style={{ margin: "8px 0", color: "#555", lineHeight: "1.6", fontSize: "14px" }}>
            {line.trim()}
          </p>
        );
      }

      return null;
    });
  });
};


function App() {
  const [conversations, setConversations] = useState([
    { id: 1, title: "Getting Started with Freelancing", preview: "How do I set my rates?", timestamp: "Today" }
  ]);
  const [currentConversation, setCurrentConversation] = useState(1);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = { id: Date.now(), type: "user", text: message, timestamp: new Date().toLocaleTimeString() };
    setMessages([...messages, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();
      const aiMessage = { id: Date.now() + 1, type: "ai", text: data.reply, timestamp: new Date().toLocaleTimeString() };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = { id: Date.now() + 1, type: "ai", text: "Error connecting to AI. Make sure the backend is running.", timestamp: new Date().toLocaleTimeString() };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    const newId = Math.max(...conversations.map(c => c.id), 0) + 1;
    const newConv = {
      id: newId,
      title: `New Conversation ${newId}`,
      preview: "Start typing..."
    };
    setConversations([newConv, ...conversations]);
    setCurrentConversation(newId);
    setMessages([]);
  };

  return (
    <div style={styles.appContainer}>
      {/* Sidebar */}
      <div style={{ ...styles.sidebar, width: sidebarOpen ? "280px" : "0px" }}>
        <div style={styles.sidebarHeader}>
          <h2 style={styles.sidebarTitle}>💬 Conversations</h2>
          <button onClick={newChat} style={styles.newChatBtn}>+</button>
        </div>
        
        <div style={styles.conversationsList}>
          {conversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => setCurrentConversation(conv.id)}
              style={{
                ...styles.conversationItem,
                background: currentConversation === conv.id ? "#f0e8d8" : "transparent",
                borderLeft: currentConversation === conv.id ? "3px solid #8B6F47" : "3px solid transparent"
              }}
            >
              <h3 style={styles.convTitle}>{conv.title}</h3>
              <p style={styles.convPreview}>{conv.preview}</p>
              <span style={styles.convTime}>{conv.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={styles.mainArea}>
        {/* Top Bar */}
        <div style={styles.topBar}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={styles.toggleBtn}>
            ☰
          </button>
          <h1 style={styles.appTitle}>Freelance Mentor AI</h1>
          <div style={{ width: "40px" }}></div>
        </div>

        {/* Messages Area */}
        <div style={styles.messagesContainer}>
          {messages.length === 0 && (
            <div style={styles.welcomeBox}>
              <h2 style={styles.welcomeTitle}>Welcome to Freelance Mentor AI</h2>
              <p style={styles.welcomeText}>Ask anything about freelancing, rates, proposals, contracts, and more.</p>
              <div style={styles.suggestionsGrid}>
                {[
                  "How to set my rates?",
                  "Writing a proposal",
                  "Contract templates",
                  "Time management tips"
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => { setMessage(suggestion); }}
                    style={styles.suggestionBtn}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} style={{ ...styles.messageWrapper, justifyContent: msg.type === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ ...styles.messageBubble, ...(msg.type === "user" ? styles.userBubble : styles.aiBubble) }}>
                {msg.type === "ai" && <span style={styles.aiAvatar}>🤖</span>}
                <div style={msg.type === "user" ? styles.userContent : styles.aiContent}>
                  {msg.type === "user" ? (
                    <p style={styles.messageText}>{msg.text}</p>
                  ) : (
                    formatReply(msg.text)
                  )}
                </div>
              </div>
              <span style={styles.timestamp}>{msg.timestamp}</span>
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.messageWrapper, justifyContent: "flex-start" }}>
              <div style={styles.typingBubble}>
                <span style={styles.typingDot}></span>
                <span style={styles.typingDot}></span>
                <span style={styles.typingDot}></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={styles.inputArea}>
          <div style={styles.inputWrapper}>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !loading && sendMessage()}
              placeholder="Ask me anything about freelancing..."
              style={styles.input}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              style={{ ...styles.sendBtn, opacity: loading ? 0.6 : 1 }}
            >
              {loading ? "⏳" : "➤"}
            </button>
          </div>
          <p style={styles.disclaimer}>Powered by Mistral AI • Always verify information for your specific situation</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  appContainer: {
    display: "flex",
    height: "100vh",
    background: "#f5f1e8",
    fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
    overflow: "hidden"
  },
  sidebar: {
    background: "linear-gradient(135deg, #faf6f0 0%, #f5f1e8 100%)",
    borderRight: "2px solid #E8DCC8",
    display: "flex",
    flexDirection: "column",
    transition: "width 0.3s ease",
    overflowY: "auto",
    boxShadow: "2px 0 8px rgba(139, 111, 71, 0.08)"
  },
  sidebarHeader: {
    padding: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "2px solid #E8DCC8"
  },
  sidebarTitle: {
    margin: "0",
    fontSize: "16px",
    fontWeight: "700",
    color: "#8B6F47"
  },
  newChatBtn: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    border: "none",
    background: "#8B6F47",
    color: "white",
    fontSize: "18px",
    cursor: "pointer",
    transition: "all 0.2s",
    fontWeight: "bold"
  },
  conversationsList: {
    flex: 1,
    overflowY: "auto",
    padding: "10px"
  },
  conversationItem: {
    padding: "12px",
    marginBottom: "8px",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  convTitle: {
    margin: "0 0 4px 0",
    fontSize: "13px",
    fontWeight: "600",
    color: "#8B6F47"
  },
  convPreview: {
    margin: "0 0 6px 0",
    fontSize: "12px",
    color: "#999",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  convTime: {
    fontSize: "11px",
    color: "#BBB"
  },
  mainArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 24px",
    background: "linear-gradient(135deg, #8B6F47 0%, #A0826D 100%)",
    borderBottom: "1px solid #9F7F58",
    boxShadow: "0 2px 8px rgba(139, 111, 71, 0.15)"
  },
  toggleBtn: {
    background: "none",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
    color: "white",
  },
  appTitle: {
    margin: "0",
    fontSize: "18px",
    fontWeight: "700",
    color: "white"
  },
  messagesContainer: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    background: "linear-gradient(135deg, #faf6f0 0%, #ede6d3 100%)"
  },
  welcomeBox: {
    textAlign: "center",
    paddingTop: "40px"
  },
  welcomeTitle: {
    margin: "0 0 12px 0",
    fontSize: "24px",
    fontWeight: "700",
    color: "#8B6F47"
  },
  welcomeText: {
    margin: "0 0 28px 0",
    fontSize: "15px",
    color: "#666"
  },
  suggestionsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "12px",
    maxWidth: "400px",
    margin: "0 auto"
  },
  suggestionBtn: {
    padding: "12px 16px",
    background: "white",
    border: "2px solid #E8DCC8",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "500",
    color: "#8B6F47",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  messageWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    alignItems: "flex-start"
  },
  messageBubble: {
    display: "flex",
    gap: "8px",
    maxWidth: "70%",
    wordBreak: "break-word"
  },
  userBubble: {
    marginLeft: "auto",
    maxWidth: "70%"
  },
  aiBubble: {
    maxWidth: "70%"
  },
  aiAvatar: {
    fontSize: "24px",
    marginTop: "4px"
  },
  userContent: {
    background: "linear-gradient(135deg, #8B6F47 0%, #A0826D 100%)",
    color: "white",
    padding: "12px 16px",
    borderRadius: "12px",
    borderBottomRight: "0"
  },
  aiContent: {
    background: "white",
    color: "#333",
    padding: "12px 16px",
    borderRadius: "12px",
    borderBottomLeft: "0",
    border: "2px solid #E8DCC8",
  },
  messageText: {
    margin: "0",
    fontSize: "14px",
    lineHeight: "1.5"
  },
  timestamp: {
    fontSize: "11px",
    color: "#999",
    marginTop: "2px"
  },
  typingBubble: {
    display: "flex",
    gap: "4px",
    padding: "12px 16px",
    background: "white",
    border: "2px solid #E8DCC8",
    borderRadius: "12px",
    borderBottomLeft: "0",
    alignItems: "center"
  },
  typingDot: {
    width: "8px",
    height: "8px",
    background: "#8B6F47",
    borderRadius: "50%",
    animation: "bounce 1.4s infinite",
    display: "inline-block"
  },
  inputArea: {
    padding: "16px 24px",
    background: "white",
    borderTop: "2px solid #E8DCC8"
  },
  inputWrapper: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    marginBottom: "8px"
  },
  input: {
    flex: 1,
    padding: "12px 16px",
    border: "2px solid #E8DCC8",
    borderRadius: "8px",
    fontSize: "14px",
    fontFamily: "inherit",
    transition: "all 0.2s",
    boxSizing: "border-box",
    color: "#333"
  },
  sendBtn: {
    width: "40px",
    height: "40px",
    borderRadius: "8px",
    border: "none",
    background: "linear-gradient(135deg, #8B6F47 0%, #A0826D 100%)",
    color: "white",
    fontSize: "16px",
    cursor: "pointer",
    transition: "all 0.2s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  disclaimer: {
    margin: "0",
    fontSize: "11px",
    color: "#999",
    textAlign: "center"
  }
};

// Add keyframe animation
const style = document.createElement('style');
style.textContent = `
  @keyframes bounce {
    0%, 80%, 100% { opacity: 0.5; }
    40% { opacity: 1; }
  }
`;
document.head.appendChild(style);

export default App;
