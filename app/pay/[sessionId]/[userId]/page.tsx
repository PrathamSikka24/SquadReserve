"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import CountdownTimer from "@/components/CountdownTimer";

type Member = {
  id: string;
  user_id: string;
  user_name: string;
  seat_id: string;
  payment_status: string;
  paid_at: number | null;
  seat_label: string;
  seat_price: number;
  seat_category: string;
};
type StatusData = {
  session: {
    id: string;
    movie_title: string;
    expires_at: number;
    status: string;
    orchestrator_name: string;
  };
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
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
function buildMessage(
  movieTitle: string,
  amount: number,
  allMembers: Member[],
  recipientId: string
): string {
  const rupees = Math.round(amount / 100);
  const others = allMembers.filter((m) => m.user_id !== recipientId).map((m) => m.user_name);
  let s = "";
  if (others.length === 1) s = ` with ${others[0]}`;
  else if (others.length === 2) s = ` with ${others[0]} and ${others[1]}`;
  else if (others.length >= 3)
    s = ` with ${others[0]}, ${others[1]}, and ${others.length - 2} other${others.length - 2 > 1 ? "s" : ""}`;
  return `BookMyShow has requested you to pay ₹${rupees} for ${movieTitle}${s}.`;
}

const QR_PATTERN = [
  1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1,
  0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1,
];

export default function PaymentPage() {
  const { sessionId, userId } = useParams() as { sessionId: string; userId: string };

  const [data, setData] = useState<StatusData | null>(null);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);
  const expiredRef = useRef(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/status`, { cache: "no-store" });
      if (!res.ok) return;
      const json: StatusData = await res.json();
      setData(json);
      const me = json.members.find((m: Member) => m.user_id === userId);
      if (me?.payment_status === "PAID") setDone(true);
      if (me?.payment_status === "EXPIRED" || json.session.status === "CLOSED") setExpired(true);
    } catch {}
  }, [sessionId, userId]);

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
      await fetch("/api/sessions/expire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      fetchStatus();
    } catch {}
  }, [sessionId, fetchStatus]);

  const handlePay = async () => {
    if (!data) return;
    setPaying(true);
    try {
      await new Promise((r) => setTimeout(r, 2000));
      const res = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userId }),
      });
      const result = await res.json();
      if (result.success) {
        setDone(true);
        toast.success("Payment successful! Your seat is confirmed 🎉");
        fetchStatus();
      } else {
        toast.error(result.error ?? "Payment failed. Try again.");
      }
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setPaying(false);
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500 animate-pulse">Loading payment...</div>
      </div>
    );
  }

  const { session, members } = data;
  const myMember = members.find((m) => m.user_id === userId);

  if (!myMember) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center gap-4 text-gray-400 px-6 text-center">
        <p className="text-xl">Payment link not found.</p>
        <Link href="/" className="text-red-400 hover:text-red-300">
          ← Go to Home
        </Link>
      </div>
    );
  }

  if (done || myMember.payment_status === "PAID") {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-xs">
          <div className="bg-gradient-to-b from-green-950/60 to-gray-900 border border-green-800 rounded-3xl overflow-hidden">
            <div className="bg-green-900/40 px-6 pt-8 pb-6 text-center">
              <div className="text-5xl mb-3">🎟️</div>
              <h2 className="text-xl font-bold text-green-400 mb-1">Seat Confirmed!</h2>
              <p className="text-white font-bold text-lg">{session.movie_title}</p>
            </div>
            <div className="relative px-4 py-1">
              <div className="border-t-2 border-dashed border-gray-700" />
              <div className="absolute left-0 top-0 -translate-y-1/2 w-5 h-5 bg-gray-950 rounded-full border-r-2 border-gray-700 -ml-2.5" />
              <div className="absolute right-0 top-0 -translate-y-1/2 w-5 h-5 bg-gray-950 rounded-full border-l-2 border-gray-700 -mr-2.5" />
            </div>
            <div className="px-6 py-5">
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <p className="text-xs text-gray-500">Passenger</p>
                  <p className="font-bold text-sm">{myMember.user_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Seat</p>
                  <p className="font-bold text-sm">{myMember.seat_label}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="font-bold text-sm">{myMember.seat_category}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Paid</p>
                  <p className="font-bold text-sm text-green-400">
                    ₹{Math.round(myMember.seat_price / 100)}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 w-28 h-28 mx-auto mb-5 flex items-center justify-center">
                <div className="grid gap-0.5" style={{ gridTemplateColumns: "repeat(8, 1fr)" }}>
                  {QR_PATTERN.map((v, i) => (
                    <div
                      key={i}
                      className={`w-2.5 h-2.5 rounded-sm ${v ? "bg-gray-900" : "bg-white"}`}
                    />
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <p className="text-xs text-gray-500 text-center mb-2">Your Group</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {members.map((m) => (
                    <span
                      key={m.id}
                      className={`text-xs px-2.5 py-1 rounded-full flex items-center gap-1
                        ${m.payment_status === "PAID" ? "bg-green-950/50 text-green-400 border border-green-800" : "bg-gray-800 text-gray-500 border border-gray-700"}`}
                    >
                      {m.user_name.split(" ")[0]}
                      {m.payment_status === "PAID" ? " ✓" : " ✗"}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 pb-6 text-center">
              <Link href="/" className="text-red-400 hover:text-red-300 text-sm">
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (expired || myMember.payment_status === "EXPIRED") {
    return (
      <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <div className="w-full max-w-xs">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-8 text-center">
            <div className="text-5xl mb-4">⏰</div>
            <h2 className="text-xl font-bold text-red-400 mb-2">Hold Expired</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              The 8-minute payment window has passed. Your seat has been released back to inventory.
            </p>
            <Link
              href="/"
              className="block bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-colors"
            >
              Book Again
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-sm mx-auto px-6 py-4 text-center">
          <h1 className="text-lg font-bold text-red-500">BookMyShow</h1>
        </div>
      </header>

      <div className="max-w-sm mx-auto px-4 py-5 space-y-4">
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm">📱</span>
            <p className="text-xs text-gray-500 font-medium">Payment Request from BookMyShow</p>
          </div>
          <p className="text-sm text-white leading-relaxed">
            {buildMessage(session.movie_title, myMember.seat_price, members, userId)}
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-xl font-bold mb-3">{session.movie_title}</h2>
          <p className="text-gray-500 text-xs mb-4">Organized by {session.orchestrator_name}</p>
          <div className="bg-gray-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">Your Seat</p>
              <p className="text-3xl font-bold">{myMember.seat_label}</p>
              <p className="text-gray-400 text-xs mt-0.5">{myMember.seat_category}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 mb-1">Amount Due</p>
              <p className="text-3xl font-bold text-white">
                ₹{Math.round(myMember.seat_price / 100)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 text-center">
          <p className="text-gray-500 text-sm mb-3">Time remaining to pay</p>
          <div className="flex justify-center">
            <CountdownTimer expiresAt={session.expires_at} onExpire={handleExpire} />
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <p className="text-sm text-gray-400 mb-3">
            Group ({data.paidCount}/{data.totalCount} paid)
          </p>
          <div className="flex gap-3 flex-wrap">
            {members.map((m) => {
              const isPaid = m.payment_status === "PAID";
              const isMe = m.user_id === userId;
              return (
                <div key={m.id} className="flex flex-col items-center gap-1">
                  <div className="relative">
                    <div
                      className={`${getColor(m.user_id)} w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm
                      ${isPaid ? "ring-2 ring-green-500" : isMe ? "ring-2 ring-yellow-500" : ""}`}
                    >
                      {initials(m.user_name)}
                    </div>
                    {isPaid && (
                      <span className="absolute -bottom-0.5 -right-0.5 bg-green-500 rounded-full w-4 h-4 flex items-center justify-center text-white text-xs font-bold">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">{m.user_name.split(" ")[0]}</p>
                  {isMe && <p className="text-xs text-yellow-400">You</p>}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={handlePay}
          disabled={paying || expired}
          className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 text-lg transition-colors"
        >
          {paying ? (
            <>
              <span className="animate-spin inline-block">⏳</span>
              <span>Connecting to GPay...</span>
            </>
          ) : (
            <>
              <span className="text-2xl font-black leading-none">G</span>
              <span>Pay ₹{Math.round(myMember.seat_price / 100)} via GPay</span>
            </>
          )}
        </button>

        <p className="text-center text-xs text-gray-700">Simulated payment — no real money transferred</p>
      </div>
    </main>
  );
}
