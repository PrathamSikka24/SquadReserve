import Link from "next/link";
import movies from "@/data/movies.json";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎬</span>
            <h1 className="text-xl font-bold text-red-500">BookMyShow</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">📍 Mumbai</span>
            <span className="bg-gray-800 text-gray-300 text-xs px-3 py-1 rounded-full border border-gray-700">
              Demo Mode
            </span>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-gray-900 to-gray-950 border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold mb-2">Now Showing</h2>
              <p className="text-gray-400">Book tickets · Split with friends · Zero float risk</p>
            </div>
          </div>
          <div className="mt-6 bg-gradient-to-r from-red-950/60 to-orange-950/40 border border-red-800/50 rounded-2xl p-5 flex items-start gap-4">
            <span className="text-3xl shrink-0">👥</span>
            <div>
              <h3 className="font-bold text-red-300 mb-1">New: Group Buy Holds</h3>
              <p className="text-gray-300 text-sm">
                No more fronting money. Select seats for your whole group — each friend pays their
                own share within 8 minutes. Confirmed = paid. Unpaid seats auto-release.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {movies.map((movie) => (
            <div
              key={movie.id}
              className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 hover:border-gray-600 transition-all hover:translate-y-[-2px] duration-200"
            >
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 h-44 flex items-center justify-center text-7xl border-b border-gray-800">
                {movie.poster}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-lg font-bold leading-tight">{movie.title}</h3>
                  <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-0.5 rounded shrink-0">
                    ⭐ {movie.imdb}
                  </span>
                </div>
                <p className="text-gray-400 text-xs mb-1">{movie.genre}</p>
                <p className="text-gray-500 text-xs mb-1">
                  {movie.language} · {movie.duration} · {movie.rating}
                </p>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">
                  {movie.description}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>{movie.shows.length} shows available</span>
                  <span>From ₹{Math.round((movie.seatPrice - 15000) / 100)}</span>
                </div>
                <Link
                  href={`/movies/${movie.id}`}
                  className="block w-full bg-red-600 hover:bg-red-500 text-white text-center font-bold py-3 rounded-xl transition-colors"
                >
                  Book Ticket
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
