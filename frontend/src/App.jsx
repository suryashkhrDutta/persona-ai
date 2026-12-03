
import { useState, useRef, useEffect } from "react";
import {
  Bot,
  User,
  Send,
  Plus,
  FileText,
  GraduationCap,
  Code2,
  Trash2,
  Menu,
  X,
  Sparkles,
  LoaderCircle
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const suggestions = [
  {
    icon: GraduationCap,
    title: "Education",
    question: "Tell me about the candidate's education."
  },
  {
    icon: Code2,
    title: "Technical skills",
    question: "What are the candidate's technical skills?"
  },
  {
    icon: Sparkles,
    title: "Projects",
    question: "Tell me about the candidate's projects."
  },
  {
    icon: FileText,
    title: "Experience",
    question: "Summarize the candidate's experience."
  }
];

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function clearChat() {
    setMessages([]);
    setInput("");
  }

  async function sendMessage(text = input) {
    const question = text.trim();

    if (!question || loading) return;

    setMessages(prev => [
      ...prev,
      { role: "user", content: question },
      { role: "assistant", content: "" }
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
      });

      if (!response.ok) {
        throw new Error(`Chat request failed (${response.status})`);
      }
      if (!response.body) {
        throw new Error("The browser did not provide a response stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        answer += decoder.decode(value, { stream: true });
        setMessages(prev => [
          ...prev.slice(0, -1),
          { role: "assistant", content: answer }
        ]);
      }

      answer += decoder.decode();
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: "assistant", content: answer }
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [
        ...prev.slice(0, -1),
        {
          role: "assistant",
          content: "Sorry, something went wrong. Check that the chat server is running and try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="app">

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-icon"><Bot size={21} /></div>
            <span>Portfolio<span className="brand-accent">AI</span></span>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <button className="new-chat" onClick={clearChat}>
          <Plus size={18} /> New conversation
        </button>

        <div className="sidebar-label">EXPLORE PROFILE</div>

        <button className="nav-item">
          <User size={17} /> About me
        </button>
        <button className="nav-item">
          <GraduationCap size={17} /> Education
        </button>
        <button className="nav-item">
          <Code2 size={17} /> Projects
        </button>
        <button className="nav-item">
          <FileText size={17} /> Resume
        </button>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">SD</div>
            <div>
              <p>Suryashekhar Dutta</p>
              <span>Computer Science Student</span>
            </div>
          </div>

          <div className="social-links">
            <a href="https://github.com/" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://linkedin.com/" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="main">

        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="topbar-title">
            <span>AI Portfolio</span>
            <span className="status-dot" />
          </div>

          <button className="icon-button" onClick={clearChat} title="Clear chat">
            <Trash2 size={18} />
          </button>
        </header>

        <section className="chat-area">

          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Sparkles size={26} />
              </div>

              <h1>Explore my profile.</h1>

              <p className="welcome-description">
                I'm an AI representative of Suryashekhar.
                Ask me about his education, technical skills,
                projects and professional background.
              </p>

              <div className="suggestions">
                {suggestions.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <button
                      className="suggestion"
                      key={index}
                      onClick={() => sendMessage(item.question)}
                    >
                      <Icon size={19} />
                      <span>{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => (
                <div
                  className={`message ${message.role}`}
                  key={index}
                >
                  <div className="message-avatar">
                    {message.role === "assistant"
                      ? <Bot size={19} />
                      : <User size={19} />}
                  </div>

                  <div className="message-content">
                    <span className="message-name">
                      {message.role === "assistant"
                        ? "Portfolio AI"
                        : "You"}
                    </span>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message assistant">
                  <div className="message-avatar">
                    <Bot size={19} />
                  </div>
                  <div className="message-content">
                    <span className="message-name">Portfolio AI</span>
                    <LoaderCircle className="loader" size={19} />
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}

        </section>

        <div className="input-section">
          <div className="input-box">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about my profile..."
              rows={1}
            />

            <button
              className="send-button"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              <Send size={18} />
            </button>
          </div>

          <p className="disclaimer">
            AI responses are generated using the candidate's provided information.
          </p>
        </div>

      </main>
    </div>
  );
}

export default App;
