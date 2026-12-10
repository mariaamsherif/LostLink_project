
import { useEffect, useState } from "react";
import "./Messages.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

function getUserIdFromToken(token) {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return payload.id;
  } catch {
    return null;
  }
}

function Messages() {
  const [userId, setUserId] = useState("");
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [showSearch, setShowSearch] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const getToken = () => localStorage.getItem("token");

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Please log in to view your messages.");
      }

      const currentUserId = getUserIdFromToken(token);

      if (!currentUserId) {
        throw new Error("Your login session is invalid. Please log in again.");
      }

      setUserId(currentUserId);

      const response = await fetch(
        `${API_URL}/api/messages/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load conversations.");
      }

      setConversations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (e) => {
    e.preventDefault();

    if (searchName.trim().length < 2) {
      setError("Enter at least 2 characters to search.");
      return;
    }

    try {
      setSearching(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/messages/search?name=${encodeURIComponent(searchName.trim())}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to search users.");
      }

      setSearchResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const openConversation = async (conversation) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/messages/${encodeURIComponent(conversation._id)}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load messages.");
      }

      setActiveConversation(conversation);
      setMessages(Array.isArray(data) ? data : []);
      setShowSearch(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async (user) => {
    const existing = conversations.find(
      conversation =>
        String(conversation.otherUser) === String(user._id)
    );

    if (existing) {
      await openConversation(existing);
      return;
    }

    const participants = [userId, user._id].sort();

    const newConversation = {
      _id: `direct:${participants.join(":")}`,
      otherUser: user._id,
      otherUserName: user.name,
      lastMessage: "",
      lastMessageDate: null
    };

    setActiveConversation(newConversation);
    setMessages([]);
    setShowSearch(false);
    setSearchName("");
    setSearchResults([]);
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!content.trim() || !activeConversation) return;

    try {
      setSending(true);
      setError("");

      const isDirect = String(activeConversation._id).startsWith("direct:");

      const response = await fetch(`${API_URL}/api/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          receiver: activeConversation.otherUser,
          match: isDirect ? null : activeConversation._id,
          content: content.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send message.");
      }

      setMessages(previous => [...previous, data]);
      setContent("");

      await loadConversations();

      if (isDirect) {
        setActiveConversation(previous => ({
          ...previous,
          _id: `direct:${[userId, previous.otherUser].sort().join(":")}`,
          lastMessage: data.content,
          lastMessageDate: data.createdAt
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  return (
    <main className="messages-page">

      <header className="messages-header">
        <div className="messages-heading-icon">💬</div>
        <div>
          <span className="messages-eyebrow">LOSTLINK COMMUNITY</span>
          <h1>Messages</h1>
          <p>Connect with students and bring lost belongings home.</p>
        </div>
      </header>

      {error && (
        <p className="messages-error" role="alert">
          ⚠️ {error}
        </p>
      )}

      <section className="messages-layout">

        <aside className="conversations-panel">
          <div className="panel-heading">
            <div>
              <h2>Conversations</h2>
              <p>Your recent chats</p>
            </div>
            <span className="conversation-count">
              {conversations.length}
            </span>
          </div>

          <button
            type="button"
            className="new-message-btn"
            onClick={() => {
              setShowSearch(!showSearch);
              setError("");
              setSearchResults([]);
            }}
          >
            + New Message
          </button>

          {showSearch && (
            <div className="contact-search">
              <form onSubmit={searchUsers}>
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchName}
                  onChange={e => setSearchName(e.target.value)}
                />
                <button type="submit" disabled={searching}>
                  {searching ? "Searching..." : "Search"}
                </button>
              </form>

              {searchResults.map(user => (
                <button
                  type="button"
                  className="search-result"
                  key={user._id}
                  onClick={() => startConversation(user)}
                >
                  <span>👤</span>
                  <strong>{user.name}</strong>
                </button>
              ))}

              {!searching && searchName.length >= 2 && searchResults.length === 0 && (
                <p>No users found.</p>
              )}
            </div>
          )}

          {loading && conversations.length === 0 ? (
            <div className="empty-conversations">
              Loading your conversations...
            </div>
          ) : conversations.length === 0 ? (
            <div className="empty-conversations">
              <div className="empty-icon">💬</div>
              <h3>No conversations yet</h3>
              <p>Start a new conversation!</p>
            </div>
          ) : (
            <ul className="conversation-list">
              {conversations.map(conversation => (
                <li key={conversation._id}>
                  <button
                    type="button"
                    className={
                      activeConversation?._id === conversation._id
                        ? "conversation-button active"
                        : "conversation-button"
                    }
                    onClick={() => openConversation(conversation)}
                  >
                    <div className="conversation-avatar">👤</div>
                    <div className="conversation-details">
                      <strong>
                        {conversation.otherUserName ||
                          `User: ${conversation.otherUser}`}
                      </strong>
                      <span>
                        {conversation.lastMessage || "No messages yet"}
                      </span>
                      <small>
                        {conversation.lastMessageDate
                          ? new Date(conversation.lastMessageDate).toLocaleString()
                          : ""}
                      </small>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="chat-panel">
          {activeConversation ? (
            <>
              <div className="chat-header">
                <div className="chat-avatar">👤</div>
                <div>
                  <h2>
                    {activeConversation.otherUserName ||
                      `User: ${activeConversation.otherUser}`}
                  </h2>
                  <span className="online-indicator">Conversation</span>
                </div>
              </div>

              <div className="messages-list">
                {messages.length === 0 ? (
                  <div className="empty-chat">
                    <div className="empty-icon">✉️</div>
                    <h3>Start the conversation!</h3>
                    <p>Send your first message below.</p>
                  </div>
                ) : (
                  messages.map(message => (
                    <div
                      key={message._id}
                      className={
                        String(message.sender?._id || message.sender) === userId
                          ? "message sent"
                          : "message received"
                      }
                    >
                      <p>{message.content}</p>
                      <small>
                        {new Date(message.createdAt).toLocaleString()}
                      </small>
                    </div>
                  ))
                )}
              </div>

              <form className="message-form" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Write your message..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                />
                <button type="submit" disabled={!content.trim() || sending}>
                  {sending ? "Sending..." : <>Send <span>➤</span></>}
                </button>
              </form>
            </>
          ) : (
            <div className="empty-chat">
              <div className="empty-chat-icon">💙</div>
              <h2>Your conversations start here</h2>
              <p>Select a conversation to view messages and reply.</p>
              <span className="chat-decoration">
                LostLink · Connecting our campus community
              </span>
            </div>
          )}
        </section>
      </section>

      <div className="messages-footer-note">
        <span>💙</span>
        Helping students connect, communicate and recover their belongings.
      </div>
    </main>
  );
}

export default Messages;
