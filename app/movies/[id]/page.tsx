import { notFound } from "next/navigation";
import Link from "next/link";
import movies from "@/data/movies.json";

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const movie = movies.find((m) => m.id === id);
  if (!movie) notFound();

  return (
    <main className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-white text-sm flex items-center gap-1">
            ← Back
          </Link>
          <h1 className="text-lg font-bold text-red-500">BookMyShow</h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex gap-5 mb-8">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 w-28 h-40 rounded-xl flex items-center justify-center text-5xl border border-gray-700 shrink-0">
            {movie.poster}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold mb-2">{movie.title}</h2>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-0.5 rounded">
                ⭐ {movie.imdb}
              </span>
              <span className="bg-gray-800 text-gray-300 text-xs px-2 py-0.5 rounded border border-gray-700">
                {movie.rating}
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-1">{movie.genre}</p>
            <p className="text-gray-400 text-sm mb-3">
              {movie.language} · {movie.duration}
            </p>
            <p className="text-gray-300 text-sm leading-relaxed">{movie.description}</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-950/50 to-orange-950/30 border border-red-800/40 rounded-2xl p-4 mb-6">
          <p className="text-red-300 font-bold text-sm mb-1">👥 Group Buy: How it works</p>
          <p className="text-gray-400 text-xs leading-relaxed">
            Click <strong className="text-white">Book as Group</strong> → pick friends → choose seats
            → 8-min hold starts → everyone gets a payment request → pay independently → confirmed
            seats = paid seats.
          </p>
        </div>

        <h3 className="text-xl font-bold mb-4">Select a Show</h3>
        <div className="space-y-4">
          {movie.shows.map((show) => (
            <div
              key={show.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-colors"
            >
              <div className="flex items-start justify-between mb-4 gap-3">
                <div className="flex-1">
                  <p className="font-bold">{show.venue}</p>
                  <p className="text-gray-500 text-sm">{show.screen}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-white text-lg">{show.time}</p>
                  <p className="text-gray-400 text-sm">{show.date}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="text-green-400 text-sm font-medium">{show.available} seats left</span>
                  <span className="text-gray-600 text-sm">
                    from ₹{Math.round((movie.seatPrice - 15000) / 100)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/book/${movie.id}?showId=${show.id}&mode=solo`}
                    className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    For Myself
                  </Link>
                  <Link
                    href={`/book/${movie.id}?showId=${show.id}&mode=group`}
                    className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors flex items-center gap-1.5"
                  >
                    👥 Book as Group
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
