"use client";

import { useEffect, useState } from "react";
import ChatBox from "@/components/ChatBox";

type ConversationItem = {
  _id: string;
  property: {
    _id: string;
    title: string;
    location: string;
  };
  tenant: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  };
  owner: {
    _id: string;
    name: string;
  };
  lastMessage?: string;
  lastMessageAt?: string;
  unreadOwner: number;
  unreadTenant: number;
};

type ActiveLease = {
  _id: string;
  property: {
    _id: string;
    title: string;
  };
  tenant: {
    _id: string;
    name: string;
    email: string;
  };
};

export default function OwnerMessagesPage() {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationItem | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // New Chat Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [activeLeases, setActiveLeases] = useState<ActiveLease[]>([]);
  const [selectedLeaseId, setSelectedLeaseId] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const [convRes, meRes, leasesRes] = await Promise.all([
        fetch("/api/chat/conversations"),
        fetch("/api/auth/me"),
        fetch("/api/leases"),
      ]);

      if (meRes.ok) {
        const meData = await meRes.json();
        setCurrentUserId(meData.user?._id || "");
      }

      if (convRes.ok) {
        const data = await convRes.json();
        const convList = data.conversations || [];
        setConversations(convList);
        if (convList.length > 0 && !selectedConversation) {
          setSelectedConversation(convList[0]);
        }
      }

      if (leasesRes.ok) {
        const leaseData = await leasesRes.json();
        const active = (leaseData.leases || []).filter(
          (l: any) => l.status === "ACTIVE"
        );
        setActiveLeases(active);
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleStartConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeaseId) return;
    setCreating(true);

    const lease = activeLeases.find((l) => l._id === selectedLeaseId);
    if (!lease) return;

    try {
      const res = await fetch("/api/chat/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: lease.property._id,
          tenantId: lease.tenant._id,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setShowNewModal(false);
        await fetchConversations();
        setSelectedConversation(data.conversation);
      }
    } catch (err) {
      console.error("Failed to create conversation:", err);
    } finally {
      setCreating(false);
    }
  };

  const filteredConversations = conversations.filter(
    (c) =>
      c.tenant?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.property?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Tenant Messaging Desk
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Directly communicate with your tenants regarding rent updates, repairs, and lease agreements.
          </p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Start New Chat
        </button>
      </div>

      {/* Dual Pane Chat Container */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Pane: Conversation List */}
        <div className="lg:col-span-4 rounded-3xl bg-white border border-gray-100 shadow-sm p-4 flex flex-col h-[640px]">
          {/* Search Box */}
          <div className="relative mb-3">
            <input
              type="text"
              placeholder="Search tenant or property..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 pl-9 pr-3 py-2 text-xs text-gray-900 outline-none focus:border-indigo-500 focus:bg-white transition"
            />
            <svg className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {loading ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="text-center py-16 px-4">
                <span className="text-2xl block mb-2">💬</span>
                <p className="text-xs font-semibold text-gray-700">No conversations</p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Click "Start New Chat" above to message an active tenant.
                </p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = selectedConversation?._id === conv._id;
                return (
                  <button
                    key={conv._id}
                    onClick={() => {
                      setSelectedConversation(conv);
                      setConversations((prev) =>
                        prev.map((c) =>
                          c._id === conv._id ? { ...c, unreadOwner: 0 } : c
                        )
                      );
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl transition flex items-start gap-3 ${
                      isSelected
                        ? "bg-indigo-50/80 border border-indigo-200"
                        : "hover:bg-gray-50 border border-transparent"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white font-bold text-xs shadow-sm">
                      {conv.tenant?.name ? conv.tenant.name[0].toUpperCase() : "T"}
                    </div>
                    <div className="overflow-hidden flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-xs text-gray-900 truncate">
                          {conv.tenant?.name || "Tenant"}
                        </h4>
                        {conv.unreadOwner > 0 && (
                          <span className="rounded-full bg-indigo-600 text-white px-1.5 py-0.2 text-[10px] font-bold">
                            {conv.unreadOwner}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-indigo-600 truncate font-medium mt-0.5">
                        🏢 {conv.property?.title}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {conv.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Chat Window */}
        <div className="lg:col-span-8">
          {selectedConversation ? (
            <ChatBox
              key={selectedConversation._id}
              conversationId={selectedConversation._id}
              currentUserId={currentUserId}
              recipientName={selectedConversation.tenant?.name || "Tenant"}
              recipientRole="TENANT"
              propertyTitle={selectedConversation.property?.title}
              propertyLocation={selectedConversation.property?.location}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-[640px] rounded-3xl bg-white border border-gray-100 p-8 text-center">
              <span className="text-4xl mb-3">💬</span>
              <h3 className="font-bold text-gray-900 text-base">Select a Tenant Conversation</h3>
              <p className="text-xs text-gray-400 max-w-sm mt-1">
                Choose a conversation from the left or start a new thread to send updates.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Start New Chat Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Start New Chat</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Select an active tenant lease to initiate communication.
                </p>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStartConversation} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Select Active Lease / Tenant *
                </label>
                <select
                  required
                  value={selectedLeaseId}
                  onChange={(e) => setSelectedLeaseId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="">-- Choose active lease --</option>
                  {activeLeases.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.property.title} – Tenant: {l.tenant.name} ({l.tenant.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedLeaseId || creating}
                  className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
                >
                  {creating ? "Starting..." : "Start Chat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
