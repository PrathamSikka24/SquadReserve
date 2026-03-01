"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import CountdownTimer from "@/components/CountdownTimer";

const ORCHESTRATOR_ID = "u_orchestrator";

type Member = {
  id: string;
  session_id: string;
  user_id: string;
  user_name: string;
  seat_id: string;
  payment_status: string;
  paid_at: number | null;
  seat_label: string;
  seat_price: number;
  seat_category: string;
};
type Session = {
  id: string;
  show_id: string;
  movie_title: string;
  orchestrator_id: string;
  orchestrator_name: string;
  created_at: number;
  expires_at: number;
  status: string;
};
type StatusData = {
  session: Session;
  members: Member[];
  secondsRemaining: number;
  paidCount: number;
  totalCount: number;
};

const AVATAR_COLORS = [
  "bg-red-600",
  "bg-blue-600",
  "bg-green-600",
  "bg-purple-600",
  "bg-orange-500",
  "bg-pink-600",
  "bg-teal-600",
  "bg-yellow-600",
];
function getColor(id: string) {
  return AVATAR_COLORS[parseInt(id.replace(/\D/g, "") || "0") % AVATAR_COLORS.length];
}
function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
function buildPreview(movieTitle: string, rupees: number, others: string[]): string {
  let s = "";
  if (others.length === 1) s = ` with ${others[0]}`;
  else if (others.length === 2) s = ` with ${others[0]} and ${others[1]}`;
  else if (others.length >= 3)
    s = ` with ${others[0]}, ${others[1]}, and ${others.length - 2} other${others.length - 2 > 1 ? "s" : ""}`;
  return `BookMyShow has requested you to pay ₹${rupees} for ${movieTitle}${s}.`;
}

export default function HoldDashboard() {
  const { sessionId } = useParams() as { sessionId: string };

  const [data, setData] = useState<StatusData | null>(null);
  const [paying, setPaying] = useState(false);
  const [expired, setExpired] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const expiredRef = useRef(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/status`, { cache: "no-store" });
      if (!res.ok) return;
      const json: StatusData = await res.json();
      setData(json);
      if (json.session.status === "CLOSED") setExpired(true);
    } catch {}
  }, [sessionId]);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const handleExpire = useCallback(async () => {
    if (expiredRef.current) return;
    expiredRef.current = true;
    setExpired(true);
    try {
      const res = await fetch("/api/sessions/expire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const result = await res.json();
      if (!result.skipped) {
        toast(`⏰ Hold closed. ${result.confirmed} confirmed, ${result.released} released.`, {
          duration: 5000,
        });
        fetchStatus();
      }
    } catch {}
  }, [sessionId, fetchStatus]);

  const handlePaySelf = async () => {
    setPaying(true);
    try {
      await new Promise((r) => setTimeout(r, 1800));
      const res = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userId: ORCHESTRATOR_ID }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("✅ Your seat is confirmed!");
        fetchStatus();
      } else {
        toast.error(result.error ?? "Payment failed");
      }
    } catch {
      toast.error("Payment failed. Try again.");
    } finally {
      setPaying(false);
    }
  };

  const copyLink = async (userId: string) => {
    const link = `${window.location.origin}/pay/${sessionId}/${userId}`;
    await navigator.clipboard.writeText(link);
    setCopied(userId);
    toast.success("Payment link copied!");
    setTimeout(() => setCopied(null), 2000);
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500 animate-pulse">Loading group hold...</div>
      </div>
    );
  }

  const { session, members, paidCount, totalCount } = data;
  const myMember = members.find((m) => m.user_id === ORCHESTRATOR_ID);
  const friends = members.filter((m) => m.user_id !== ORCHESTRATOR_ID);
  const totalSecured = members
    .filter((m) => m.payment_status === "PAID")
    .reduce((s, m) => s + m.seat_price, 0);
  const allPaid = paidCount === totalCount && totalCount > 0;
  const sessionClosed = session.status === "CLOSED";

  const statusBadge = (status: string) => {
    if (status === "PAID")
      return { icon: "✅", label: "Paid", cls: "text-green-400 bg-green-950/50 border-green-800" };
    if (status === "EXPIRED")
      return { icon: "❌", label: "Expired", cls: "text-red-400 bg-red-950/50 border-red-800" };
    return { icon: "⏳", label: "Pending", cls: "text-yellow-400 bg-yellow-950/50 border-yellow-800" };
  };

  return (
    <main className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-red-500">BookMyShow</h1>
          <span className="text-xs text-gray-600">Group Hold Dashboard</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{session.movie_title}</h2>
            <p className="text-gray-500 text-sm mt-0.5">Organized by {session.orchestrator_name}</p>
          </div>
          <span
            className={`text-xs px-3 py-1.5 rounded-full border font-medium shrink-0
            ${allPaid ? "text-green-400 bg-green-950/40 border-green-800" : sessionClosed || expired ? "text-gray-400 bg-gray-800 border-gray-700" : "text-orange-400 bg-orange-950/40 border-orange-800"}`}
          >
            {allPaid ? "🎉 All Confirmed" : sessionClosed || expired ? "⏰ Closed" : "🔒 Active Hold"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex items-center justify-center">
            {!expired && !sessionClosed ? (
              <CountdownTimer expiresAt={session.expires_at} onExpire={handleExpire} />
            ) : (
              <div className="text-center">
                <div className="text-4xl mb-2">⏰</div>
                <p className="text-gray-500 text-sm">Hold Closed</p>
              </div>
            )}
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <p className="text-gray-600 text-xs mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-400">
                {paidCount}/{totalCount}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-xs mb-1">Revenue Secured</p>
              <p className="text-xl font-bold">₹{Math.round(totalSecured / 100)}</p>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-1.5 mt-1">
              <div
                className="bg-green-500 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${totalCount > 0 ? (paidCount / totalCount) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        {myMember && myMember.payment_status === "PENDING" && !expired && !sessionClosed && (
          <div className="bg-gradient-to-r from-red-950/50 to-orange-950/30 border border-red-800/60 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-bold text-lg">Pay Your Share</p>
                <p className="text-gray-400 text-sm">
                  Seat {myMember.seat_label} · {myMember.seat_category}
                </p>
              </div>
              <p className="text-2xl font-bold">₹{Math.round(myMember.seat_price / 100)}</p>
            </div>
            <button
              onClick={handlePaySelf}
              disabled={paying}
              className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              {paying ? (
                <>
                  <span className="animate-spin">⏳</span> Connecting to GPay...
                </>
              ) : (
                <>
                  <span className="text-xl font-black">G</span> Pay ₹
                  {Math.round(myMember.seat_price / 100)} via GPay
                </>
              )}
            </button>
          </div>
        )}

        {myMember?.payment_status === "PAID" && (
          <div className="bg-green-950/30 border border-green-800 rounded-xl p-4 text-center">
            <p className="text-green-400 font-bold">
              ✅ Your seat {myMember.seat_label} is confirmed!
            </p>
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="font-bold mb-4">All Members</h3>
          <div className="space-y-3">
            {members.map((member) => {
              const isYou = member.user_id === ORCHESTRATOR_ID;
              const badge = statusBadge(member.payment_status);
              return (
                <div key={member.id} className="flex items-center gap-3">
                  <span
                    className={`${getColor(member.user_id)} w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0`}
                  >
                    {initials(member.user_name)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">
                      {isYou ? `${member.user_name} (You)` : member.user_name}
                    </p>
                    <p className="text-gray-600 text-xs">
                      Seat {member.seat_label} · ₹{Math.round(member.seat_price / 100)} ·{" "}
                      {member.seat_category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs px-2 py-1 rounded-full border ${badge.cls}`}>
                      {badge.icon} {badge.label}
                    </span>
                    {!isYou && member.payment_status === "PENDING" && !expired && !sessionClosed && (
                      <>
                        <button
                          onClick={() => copyLink(member.user_id)}
                          className="text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded-lg transition-colors"
                          title="Copy payment link"
                        >
                          {copied === member.user_id ? "✓" : "🔗"}
                        </button>
                        <Link
                          href={`/pay/${sessionId}/${member.user_id}`}
                          target="_blank"
                          className="text-xs bg-blue-700 hover:bg-blue-600 px-2.5 py-1 rounded-lg transition-colors font-medium"
                        >
                          Open →
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {friends.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="font-bold mb-3 flex items-center gap-2 text-sm">
              📱 Notifications Dispatched
            </h3>
            <div className="space-y-2">
              {friends.map((member) => {
                const others = members.filter((m) => m.user_id !== member.user_id).map((m) => m.user_name);
                const preview = buildPreview(
                  session.movie_title,
                  Math.round(member.seat_price / 100),
                  others
                );
                return (
                  <div key={member.id} className="bg-gray-800/80 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">To: {member.user_name}</p>
                    <p className="text-sm text-gray-200 leading-relaxed">&quot;{preview}&quot;</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!expired && !sessionClosed && (
          <div className="bg-blue-950/30 border border-blue-900/50 rounded-xl p-4">
            <p className="text-blue-300 font-bold text-sm mb-1">🧪 Demo: Simulate friends paying</p>
            <p className="text-blue-200/60 text-xs leading-relaxed">
              Click <strong className="text-blue-300">Open →</strong> next to each friend to launch
              their payment screen in a new tab. Or copy 🔗 the link. This simulates each person
              independently receiving and acting on their payment request.
            </p>
          </div>
        )}

        {(sessionClosed || expired) && (
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-5">
            <h3 className="font-bold mb-4">Final Summary</h3>
            <div className="grid grid-cols-3 gap-3 text-center mb-4">
              <div className="bg-green-950/30 border border-green-900 rounded-xl p-3">
                <p className="text-2xl font-bold text-green-400">
                  {members.filter((m) => m.payment_status === "PAID").length}
                </p>
                <p className="text-xs text-gray-500">Confirmed</p>
              </div>
              <div className="bg-red-950/30 border border-red-900 rounded-xl p-3">
                <p className="text-2xl font-bold text-red-400">
                  {members.filter((m) => m.payment_status !== "PAID").length}
                </p>
                <p className="text-xs text-gray-500">Released</p>
              </div>
              <div className="bg-gray-800 border border-gray-700 rounded-xl p-3">
                <p className="text-2xl font-bold text-white">₹{Math.round(totalSecured / 100)}</p>
                <p className="text-xs text-gray-500">Captured</p>
              </div>
            </div>
            <Link
              href="/"
              className="block w-full text-center bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-colors"
            >
              ← Book Another Movie
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
