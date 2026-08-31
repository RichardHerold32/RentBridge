"use client";

import { useEffect, useState } from "react";
import ChatBox from "@/components/ChatBox";

export default function TenantMessagesPage() {
  const [conversation, setConversation] = useState<any | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [noLease, setNoLease] = useState(false);

  useEffect(() => {
    async function loadTenantChat() {
      try {
        setLoading(true);
        const [meRes, leasesRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/leases"),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          setCurrentUserId(meData.user?._id || "");
        }

        if (leasesRes.ok) {
          const leaseData = await leasesRes.json();
          const leases = leaseData.leases || [];
          const activeLease = leases.find((l: any) => l.status === "ACTIVE") || leases[0];

          if (!activeLease) {
            setNoLease(true);
            setLoading(false);
            return;
          }

          // Fetch or initialize conversation with the landlord for this property
          const convRes = await fetch("/api/chat/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              propertyId: activeLease.property._id,
              tenantId: activeLease.tenant._id,
            }),
          });

          if (convRes.ok) {
            const data = await convRes.json();
            setConversation(data.conversation);
          }
        }
      } catch (err) {
        console.error("Failed to load tenant chat:", err);
      } finally {
        setLoading(false);
      }
    }

    loadTenantChat();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Landlord Direct Chat
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Direct communication channel with your property owner for rent queries, repair coordination, and notices.
        </p>
      </div>

      {loading ? (
        <div className="h-[640px] rounded-3xl bg-gray-200 animate-pulse" />
      ) : noLease ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-20 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
            💬
          </div>
          <h3 className="text-base font-bold text-gray-900">No Active Tenancy Lease</h3>
          <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
            Once your property owner assigns an active lease to your account, direct messaging with your landlord will be enabled here.
          </p>
        </div>
      ) : conversation ? (
        <div className="max-w-4xl">
          <ChatBox
            conversationId={conversation._id}
            currentUserId={currentUserId}
            recipientName={conversation.owner?.name || "Landlord"}
            recipientRole="OWNER"
            propertyTitle={conversation.property?.title}
            propertyLocation={conversation.property?.location}
          />
        </div>
      ) : (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center text-xs text-gray-400">
          Could not establish chat connection. Please try again.
        </div>
      )}
    </div>
  );
}
