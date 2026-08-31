"use client";

import { useEffect, useRef, useState } from "react";

type ChatMessage = {
  _id: string;
  sender: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  content: string;
  read: boolean;
  createdAt: string;
};

type ChatBoxProps = {
  conversationId: string;
  currentUserId: string;
  recipientName: string;
  recipientRole: "OWNER" | "TENANT";
  propertyTitle?: string;
  propertyLocation?: string;
};

const QUICK_CHIPS = [
  "Rent payment acknowledged 👍",
  "Technician visit scheduled 🛠️",
  "Please share meter reading photo ⚡",
  "Can we discuss lease renewal? 📄",
];

export default function ChatBox({
  conversationId,
  currentUserId,
  recipientName,
  recipientRole,
  propertyTitle,
  propertyLocation,
}: ChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async (isFirstLoad = false) => {
    if (!conversationId) return;
    try {
      if (isFirstLoad) setLoading(true);
      const res = await fetch(`/api/chat/messages?conversationId=${conversationId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    } finally {
      if (isFirstLoad) setLoading(false);
    }
  };

  const markAsRead = async () => {
    if (!conversationId) return;
    try {
      await fetch("/api/chat/messages/read", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId }),
      });
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  useEffect(() => {
    fetchMessages(true);
    markAsRead();

    // Real-time polling every 3.5 seconds
    const interval = setInterval(() => {
      fetchMessages(false);
    }, 3500);

    return () => clearInterval(interval);
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || sending) return;

    setInputText("");
    setSending(true);

    // Optimistic message update
    const tempId = `temp-${Date.now()}`;
    const optimisticMessage: ChatMessage = {
      _id: tempId,
      sender: {
        _id: currentUserId,
        name: "You",
        email: "",
        role: recipientRole === "OWNER" ? "TENANT" : "OWNER",
      },
      content: text,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          content: text,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) =>
          prev.map((m) => (m._id === tempId ? data.message : m))
        );
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[640px] rounded-3xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white text-sm shadow-sm">
            {recipientName ? recipientName[0].toUpperCase() : "U"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white">{recipientName}</h3>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                {recipientRole === "OWNER" ? "Landlord" : "Tenant"}
              </span>
            </div>
            {propertyTitle && (
              <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-xs sm:max-w-md">
                🏢 {propertyTitle} {propertyLocation ? `• ${propertyLocation}` : ""}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="hidden sm:inline">Active</span>
        </div>
      </div>

      {/* Message History Area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
        {loading ? (
          <div className="flex items-center justify-center h-full text-xs text-gray-400">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-xl font-bold mb-2">
              💬
            </span>
            <p className="text-sm font-semibold text-gray-700">No messages yet</p>
            <p className="text-xs text-gray-400 max-w-xs mt-1">
              Start the conversation regarding rent, maintenance, or property questions.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender._id === currentUserId;
            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                    isMe
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-white text-gray-800 border border-gray-100 rounded-bl-none"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-gray-400">
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {isMe && (
                    <span>
                      {msg.read ? " • Read ✓✓" : " • Sent ✓"}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Reply Chips */}
      <div className="px-4 py-2 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[10px] uppercase font-bold text-gray-400 shrink-0">
          Quick:
        </span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => handleSendMessage(chip)}
            className="rounded-full bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 px-3 py-1 text-[11px] font-medium whitespace-nowrap transition"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Message Input Box */}
      <div className="p-4 bg-white border-t border-gray-100">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Type a message... (Press Enter to send)"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={sending}
            className="flex-1 rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-xs text-gray-900 outline-none focus:border-indigo-500 focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className="rounded-2xl bg-indigo-600 px-5 py-3 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm transition disabled:opacity-50 flex items-center gap-1.5"
          >
            {sending ? (
              "Sending..."
            ) : (
              <>
                <span>Send</span>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
