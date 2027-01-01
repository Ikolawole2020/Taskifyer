'use client';
import { useState, useEffect } from 'react';
import API from '@/lib/api';

export default function ChatBox({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendError, setSendError] = useState('');

  // Fetch messages and poll every 3 seconds for new messages
  // Chat is always open (no payment gating)
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await API.get(`/messages/?room=${roomId}`);
        setMessages(response.data || []);
      } catch (error) {
        console.error('Failed to load messages', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSendError('');
    try {
      const response = await API.post('/messages/', {
        room: roomId,
        content: newMessage,
      });
      setMessages((prev) => [...prev, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message', error);
      setSendError(
        error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'Failed to send message. Please try again.'
      );
    }
  };

  if (loading) {
    return <div className="text-slate-400 p-4">Loading chat...</div>;
  }

  return (
    <div className="flex flex-col h-[450px] bg-slate-900 border border-slate-800 rounded-xl p-4 text-white shadow-xl">
      <div className="text-sm font-semibold text-slate-400 pb-2 border-b border-slate-800 mb-3">
        Booking Chat
      </div>

      {/* Caution Banner - Always visible */}
      <div className="flex items-center gap-3 p-3 mb-3 rounded-lg bg-amber-900/30 border border-amber-700/50 text-amber-300 text-xs">
        <span className="text-lg flex-shrink-0">⚠️</span>
        <div className="text-sm leading-relaxed">
          <strong>Stay safe on Taskifyer</strong> — Never pay or communicate outside the platform.
          <br />
          We don't support off-platform transactions. If someone asks you to pay directly,
          <strong>report them immediately</strong>.
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-3">
        {messages.length === 0 ? (
          <div className="text-center text-slate-500 text-sm mt-20">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              <span className="text-xs text-slate-400">{msg.sender_name}</span>
              <div className="bg-slate-800 p-3 rounded-lg max-w-[80%] mt-1 text-sm text-slate-200">
                {msg.content}
              </div>
            </div>
          ))
        )}
      </div>

      {sendError ? (
        <p className="text-red-400 text-xs mb-2">{sendError}</p>
      ) : null}

      <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-slate-800">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message to your provider/client..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="bg-indigo-600 px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-500 transition disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}