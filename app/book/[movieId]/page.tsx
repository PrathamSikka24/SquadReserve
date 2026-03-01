"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import movies from "@/data/movies.json";
import contacts from "@/data/contacts.json";
import ContactPicker from "@/components/ContactPicker";
import SeatMap from "@/components/SeatMap";

const ORCHESTRATOR = { id: "u_orchestrator", name: "Aditya Kumar" };

type Contact = (typeof contacts)[0];
type Seat = {
  id: string;
  show_id: string;
  label: string;
  row_label: string;
  col_number: number;
  category: string;
  price: number;
  status: string;
};

function buildNotifPreview(
  movieTitle: string,
  amount: number,
  allNames: string[],
  recipientName: string
): string {
  const rupees = Math.round(amount / 100);
  const others = allNames.filter((n) => n !== recipientName);
  let friendStr = "";
  if (others.length === 1) friendStr = ` with ${others[0]}`;
  else if (others.length === 2) friendStr = ` with ${others[0]} and ${others[1]}`;
  else if (others.length >= 3)
    friendStr = ` with ${others[0]}, ${others[1]}, and ${others.length - 2} other${others.length - 2 > 1 ? "s" : ""}`;
  return `BookMyShow has requested you to pay ₹${rupees} for ${movieTitle}${friendStr}.`;
}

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

function BookingContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const movieId = params.movieId as string;
  const showId = searchParams.get("showId") || "";
  const mode = searchParams.get("mode") || "group";

  const movie = movies.find((m) => m.id === movieId);
  const show = movie?.shows.find((s) => s.id === showId);

  const [step, setStep] = useState(mode === "group" ? 1 : 2);
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatsError, setSeatsError] = useState<string | null>(null);

  useEffect(() => {
    if (!showId) {
      setSeatsLoading(false);
      setSeats([]);
      setSeatsError(null);
      return;
    }
    setSeatsLoading(true);
    setSeatsError(null);
    fetch(`/api/seats/availability?showId=${encodeURIComponent(showId)}`)
      .then((r) => r.json())
      .then((data) => {
        const seatList = data.seats ?? [];
        setSeats(Array.isArray(seatList) ? seatList : []);
        setSeatsError(seatList.length === 0 && !data.error ? "No seats found for this show" : null);
      })
      .catch(() => {
        setSeats([]);
        setSeatsError("Failed to load seats");
      })
      .finally(() => setSeatsLoading(false));
  }, [showId]);

  if (!movie || !show) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-gray-400">
        <p>Show not found.</p>
        <Link href="/" className="text-red-400 hover:text-red-300">
          ← Go back
        </Link>
      </div>
    );
  }

  const totalMembers = mode === "group" ? selectedContacts.length + 1 : 1;
  const requiredSeats = totalMembers;
  const allMemberNames = [ORCHESTRATOR.name, ...selectedContacts.map((c) => c.name)];

  const handleToggleSeat = (seatId: string) => {
    setSelectedSeatIds((prev) => {
      if (prev.includes(seatId)) return prev.filter((id) => id !== seatId);
      if (prev.length >= requiredSeats) {
        toast.error(`Select exactly ${requiredSeats} seat${requiredSeats > 1 ? "s" : ""} (one per person)`);
        return prev;
      }
      return [...prev, seatId];
    });
  };

  const handleSubmit = async () => {
    if (selectedSeatIds.length !== requiredSeats) {
      toast.error(`Please select ${requiredSeats} seat${requiredSeats > 1 ? "s" : ""}`);
      return;
    }
    setLoading(true);

    const members =
      mode === "solo"
        ? [{ userId: ORCHESTRATOR.id, userName: ORCHESTRATOR.name, seatId: selectedSeatIds[0] }]
        : [
            { userId: ORCHESTRATOR.id, userName: ORCHESTRATOR.name, seatId: selectedSeatIds[0] },
            ...selectedContacts.map((c, i) => ({
              userId: c.id,
              userName: c.name,
              seatId: selectedSeatIds[i + 1],
            })),
          ];

    try {
      const res = await fetch("/api/sessions/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showId,
          movieTitle: movie.title,
          orchestratorId: ORCHESTRATOR.id,
          orchestratorName: ORCHESTRATOR.name,
          members,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create session");
      toast.success(mode === "group" ? "🔒 Hold created! Notifying friends..." : "✅ Seat booked!");
      router.push(`/hold/${data.sessionId}`);
    } catch (e: unknown) {
      const err = e as Error;
      toast.error(err.message ?? "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const mySelectedSeat = seats.find((s) => s.id === selectedSeatIds[0]);

  const steps = ["Select Friends", "Choose Seats", "Review & Confirm"];

  return (
    <main className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => (step > 1 && mode === "group" ? setStep((s) => s - 1) : router.back())}
            className="text-gray-400 hover:text-white text-sm"
          >
            ← Back
          </button>
          <h1 className="text-lg font-bold text-red-500">BookMyShow</h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 flex items-center gap-3">
          <span className="text-3xl">{movie.poster}</span>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold">{movie.title}</h2>
            <p className="text-gray-400 text-sm truncate">
              {show.date} · {show.time} · {show.venue}
            </p>
          </div>
          {mode === "group" && (
            <span className="bg-red-950/60 border border-red-800 text-red-300 text-xs px-2 py-1 rounded-full shrink-0">
              👥 Group
            </span>
          )}
        </div>

        {mode === "group" && (
          <div className="flex items-center mb-6 gap-1">
            {steps.map((label, i) => (
              <div key={i} className="flex items-center flex-1">
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                      ${step > i + 1 ? "bg-green-600 text-white" : step === i + 1 ? "bg-red-600 text-white" : "bg-gray-800 text-gray-500"}`}
                  >
                    {step > i + 1 ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-xs hidden sm:block ${step === i + 1 ? "text-white" : "text-gray-600"}`}
                  >
                    {label}
                  </span>
                </div>
                {i < 2 && <div className="flex-1 h-px bg-gray-800 mx-2" />}
              </div>
            ))}
          </div>
        )}

        {step === 1 && mode === "group" && (
          <>
            <ContactPicker
              contacts={contacts}
              selected={selectedContacts}
              onChange={setSelectedContacts}
              max={7}
            />
            <div className="mt-6">
              <button
                onClick={() => setStep(2)}
                disabled={selectedContacts.length === 0}
                className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold py-4 rounded-xl text-lg transition-colors"
              >
                Continue to Seat Selection ({selectedContacts.length} friend
                {selectedContacts.length !== 1 ? "s" : ""} selected) →
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="mb-4">
              <h3 className="font-bold text-lg">
                Select {requiredSeats} Seat{requiredSeats > 1 ? "s" : ""}
              </h3>
              <p className="text-gray-400 text-sm mt-0.5">
                {mode === "group"
                  ? `1 seat for you (seat #1) + ${selectedContacts.length} for friends.`
                  : "Pick your seat."}
              </p>
            </div>

            {seatsLoading ? (
              <div className="text-center py-16 text-gray-500 animate-pulse">Loading seat map...</div>
            ) : seatsError || seats.length === 0 ? (
              <div className="rounded-2xl border border-amber-800/50 bg-amber-950/30 p-8 text-center">
                <p className="text-amber-300 font-medium mb-2">
                  {seatsError ?? "No seats available for this show"}
                </p>
                <p className="text-gray-400 text-sm mb-4">
                  The database may still be initializing. Try refreshing the page, or ensure the dev
                  server has started (seats are seeded on first API call).
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-sm font-medium"
                >
                  Retry
                </button>
              </div>
            ) : (
              <SeatMap
                seats={seats}
                selectedSeatIds={selectedSeatIds}
                onToggle={handleToggleSeat}
              />
            )}

            {mode === "group" && selectedSeatIds.length > 0 && seats.length > 0 && (
              <div className="mt-5 bg-gray-900 border border-gray-800 rounded-xl p-4">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Seat Assignment</h4>
                <div className="space-y-2">
                  {selectedSeatIds.map((seatId, i) => {
                    const seat = seats.find((s) => s.id === seatId);
                    const person = i === 0 ? ORCHESTRATOR : selectedContacts[i - 1];
                    if (!person) return null;
                    return (
                      <div key={seatId} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span
                            className={`${getColor(person.id)} w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold`}
                          >
                            {person.name[0]}
                          </span>
                          <span className="text-gray-300">
                            {i === 0 ? `${person.name} (You)` : person.name}
                          </span>
                        </span>
                        <span className="text-gray-500 text-xs">
                          Seat {seat?.label ?? "..."} · ₹{seat ? Math.round(seat.price / 100) : "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between bg-gray-900 border border-gray-800 rounded-xl p-4 gap-4">
              <div>
                <p className="text-sm text-gray-400">
                  {selectedSeatIds.length}/{requiredSeats} seats selected
                </p>
                {mySelectedSeat && (
                  <p className="text-xs text-gray-600">
                    Your seat: {mySelectedSeat.label} · ₹{Math.round(mySelectedSeat.price / 100)}
                  </p>
                )}
              </div>
              <button
                onClick={() => (mode === "group" ? setStep(3) : handleSubmit())}
                disabled={selectedSeatIds.length !== requiredSeats || loading}
                className="bg-red-600 hover:bg-red-500 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold px-6 py-3 rounded-xl transition-colors shrink-0"
              >
                {mode === "group" ? "Review →" : loading ? "Booking..." : "Book Now"}
              </button>
            </div>
          </>
        )}

        {step === 3 && mode === "group" && (
          <>
            <h3 className="font-bold text-xl mb-5">Review Group Hold</h3>

            <div className="bg-amber-950/30 border border-amber-800/50 rounded-xl p-4 mb-5">
              <p className="text-amber-300 font-bold text-sm">⏱ 8-Minute Hold Window</p>
              <p className="text-amber-200/60 text-xs mt-1">
                Once you confirm, all seats are locked instantly. Friends receive payment requests.
                Paid seats = confirmed. Unpaid seats auto-release at 0:00.
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-5">
              <h4 className="font-bold mb-4 flex items-center justify-between">
                <span>Group of {totalMembers}</span>
                <span className="text-gray-500 text-sm font-normal">
                  Total: ₹
                  {Math.round(
                    selectedSeatIds.reduce((s, id) => s + (seats.find((x) => x.id === id)?.price ?? 0), 0) /
                      100
                  )}
                </span>
              </h4>
              <div className="space-y-3">
                {selectedSeatIds.map((seatId, i) => {
                  const seat = seats.find((s) => s.id === seatId);
                  const person = i === 0 ? ORCHESTRATOR : selectedContacts[i - 1];
                  if (!person) return null;
                  const preview = buildNotifPreview(
                    movie.title,
                    seat?.price ?? 0,
                    allMemberNames,
                    person.name
                  );
                  return (
                    <div key={seatId} className="border border-gray-700/60 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="flex items-center gap-2 font-medium text-sm">
                          <span
                            className={`${getColor(person.id)} w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold`}
                          >
                            {person.name[0]}
                          </span>
                          {i === 0 ? `${person.name} (You)` : person.name}
                        </span>
                        <span className="text-gray-400 text-sm">
                          Seat {seat?.label} · ₹{seat ? Math.round(seat.price / 100) : "—"}
                        </span>
                      </div>
                      {i !== 0 && <p className="text-xs text-gray-600 italic ml-9">📱 &quot;{preview}&quot;</p>}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold py-4 rounded-xl text-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin inline-block">⏳</span> Creating Hold...
                </>
              ) : (
                "🔒 Lock Seats & Notify Friends"
              )}
            </button>
          </>
        )}
      </div>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-gray-950 text-gray-500 animate-pulse">
          Loading...
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
