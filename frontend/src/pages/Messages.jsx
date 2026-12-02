
import { useState } from "react";
import "./Messages.css";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000";

function Messages() {
    const [userId, setUserId] = useState("");
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Load conversations for the current user
    const loadConversations = async () => {
        if (!userId.trim()) {
            setError("Please enter your user ID.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/api/messages/conversations/${userId.trim()}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load conversations.");
            }

            setConversations(data);
            setActiveConversation(null);
            setMessages([]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Open a conversation and load its messages
    const openConversation = async (conversation) => {
        try {
            setLoading(true);
            setError("");

            setActiveConversation(conversation);

            const response = await fetch(
                `${API_URL}/api/messages/${conversation._id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load messages.");
            }

            setMessages(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Send a message
    const sendMessage = async (e) => {
        e.preventDefault();

        if (!content.trim() || !activeConversation) return;

        try {
            setError("");

            const response = await fetch(`${API_URL}/api/messages`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    sender: userId.trim(),
                    receiver: activeConversation.otherUser,
                    match: activeConversation._id,
                    content: content.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to send message.");
            }

            setMessages(previous => [...previous, data]);
            setContent("");

            setConversations(previous =>
                previous
                    .map(conversation =>
                        conversation._id === activeConversation._id
                            ? {
                                ...conversation,
                                lastMessage: data.content,
                                lastMessageDate: data.createdAt
                            }
                            : conversation
                    )
                    .sort(
                        (a, b) =>
                            new Date(b.lastMessageDate) -
                            new Date(a.lastMessageDate)
                    )
            );

            setActiveConversation(previous => ({
                ...previous,
                lastMessage: data.content,
                lastMessageDate: data.createdAt
            }));
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <main className="messages-page">
            <header className="messages-header">
                <h1>LostLink Messages</h1>
                <p>Communicate with people about your lost and found items.</p>
            </header>

            <section className="user-section">
                <label htmlFor="userId">Your User ID</label>

                <div className="user-input-group">
                    <input
                        id="userId"
                        type="text"
                        placeholder="Enter your MongoDB User ID"
                        value={userId}
                        onChange={e => setUserId(e.target.value)}
                    />

                    <button
                        type="button"
                        onClick={loadConversations}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Load Conversations"}
                    </button>
                </div>
            </section>

            {error && (
                <p className="messages-error" role="alert">
                    {error}
                </p>
            )}

            <section className="messages-layout">
                <aside className="conversations-panel">
                    <h2>Conversations</h2>

                    {conversations.length === 0 ? (
                        <p>No conversations found.</p>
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
                                        <strong>
                                            User: {conversation.otherUser}
                                        </strong>

                                        <span>
                                            {conversation.lastMessage}
                                        </span>

                                        <small>
                                            {new Date(
                                                conversation.lastMessageDate
                                            ).toLocaleString()}
                                        </small>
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
                                <h2>
                                    Chat with {String(activeConversation.otherUser)}
                                </h2>
                            </div>

                            <div className="messages-list">
                                {messages.length === 0 ? (
                                    <p>No messages yet.</p>
                                ) : (
                                    messages.map(message => {
                                        const isSent =
                                            String(message.sender) === userId.trim();

                                        return (
                                            <div
                                                key={message._id}
                                                className={
                                                    isSent
                                                        ? "message sent"
                                                        : "message received"
                                                }
                                            >
                                                <p>{message.content}</p>
                                                <small>
                                                    {new Date(
                                                        message.createdAt
                                                    ).toLocaleString()}
                                                </small>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <form
                                className="message-form"
                                onSubmit={sendMessage}
                            >
                                <input
                                    type="text"
                                    placeholder="Write your message..."
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                />

                                <button
                                    type="submit"
                                    disabled={!content.trim() || loading}
                                >
                                    Send
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="empty-chat">
                            <h2>Select a conversation</h2>
                            <p>
                                Choose a conversation to view messages and reply.
                            </p>
                        </div>
                    )}
                </section>
            </section>
        </main>
    );
}

export default Messages;
