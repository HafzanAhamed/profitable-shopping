import { useEffect, useState } from 'react';
import { deleteChatSession, fetchChatMessages, fetchChatSessions, sendAdminChatMessage } from '../api';
import { ChatBot } from './ChatBot';

export function AdminChat() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState('');
  const [messages, setMessages] = useState([]);

  const loadSessions = async () => {
    try {
      const data = await fetchChatSessions();
      setSessions(data);
      if (!activeSessionId && data.length) {
        setActiveSessionId(data[0].sessionId);
      }
    } catch {
      /* ignore */
    }
  };

  const loadMessages = async (sessionId) => {
    if (!sessionId) return;
    try {
      const data = await fetchChatMessages(sessionId);
      const mapped = data.map((msg) => ({
        from: msg.from === 'admin' ? 'user' : 'bot',
        text: msg.text,
      }));
      setMessages(mapped);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 6000);
    return () => clearInterval(interval);
  }, [activeSessionId]);

  useEffect(() => {
    loadMessages(activeSessionId);
    if (!activeSessionId) return;
    const interval = setInterval(() => loadMessages(activeSessionId), 4000);
    return () => clearInterval(interval);
  }, [activeSessionId]);

  const handleSend = async (text) => {
    if (!activeSessionId) return;
    await sendAdminChatMessage({ sessionId: activeSessionId, text });
    await loadMessages(activeSessionId);
  };

  const handleDeleteSession = async (sessionId) => {
    const ok = window.confirm('Delete this chat session? This cannot be undone.');
    if (!ok) return;
    try {
      await deleteChatSession(sessionId);
      setSessions((prev) => prev.filter((session) => session.sessionId !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId('');
        setMessages([]);
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card-glow rounded-2xl p-4 space-y-3 lg:col-span-1">
        <p className="pill">Store Assistant</p>
        <h3 className="font-display text-lg">Customer chats</h3>
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {!sessions.length && <p className="text-sm text-ink/60">No messages yet.</p>}
          {sessions.map((session) => (
            <div
              key={session.sessionId}
              className={`w-full rounded-xl border px-3 py-2 text-sm transition ${
                activeSessionId === session.sessionId
                  ? 'border-ink bg-mist/70'
                  : 'border-mist bg-white hover:bg-mist/40'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveSessionId(session.sessionId)}
                className="w-full text-left"
              >
                <p className="font-semibold">{session.customerName || 'Customer'}</p>
                <p className="text-xs text-ink/60 truncate">{session.lastMessage}</p>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSession(session.sessionId)}
                className="mt-2 text-xs font-semibold text-coral"
              >
                Delete chat
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2">
        {activeSessionId ? (
          <ChatBot messages={messages} onSend={handleSend} userName="Admin" />
        ) : (
          <div className="card-glow rounded-2xl p-6 text-sm text-ink/60">
            Select a conversation to reply.
          </div>
        )}
      </div>
    </div>
  );
}
