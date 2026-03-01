"use client";

type Seat = {
  id: string;
  label: string;
  row_label: string;
  col_number: number;
  category: string;
  price: number;
  status: string;
};

interface Props {
  seats: Seat[];
  selectedSeatIds: string[];
  onToggle: (seatId: string) => void;
}

export default function SeatMap({ seats, selectedSeatIds, onToggle }: Props) {
  const rows = Array.from(new Set(seats.map((s) => s.row_label))).sort();
  const cols = Array.from(new Set(seats.map((s) => s.col_number))).sort((a, b) => a - b);

  const getSeat = (row: string, col: number) =>
    seats.find((s) => s.row_label === row && s.col_number === col);

  const getSeatClass = (seat: Seat): string => {
    const isSelected = selectedSeatIds.includes(seat.id);
    if (isSelected)
      return "bg-yellow-400 border-yellow-300 text-black hover:bg-yellow-300 cursor-pointer";
    if (seat.status === "HELD")
      return "bg-orange-950 border-orange-800 text-orange-700 cursor-not-allowed";
    if (seat.status === "CONFIRMED")
      return "bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed";
    if (seat.category === "PREMIUM")
      return "bg-purple-900 border-purple-700 hover:bg-purple-700 cursor-pointer";
    if (seat.category === "STANDARD")
      return "bg-green-900 border-green-700 hover:bg-green-700 cursor-pointer";
    return "bg-blue-950 border-blue-800 hover:bg-blue-800 cursor-pointer";
  };

  const isClickable = (seat: Seat) =>
    seat.status === "AVAILABLE" || selectedSeatIds.includes(seat.id);

  const premiumPrice = seats.find((s) => s.category === "PREMIUM")?.price || 0;
  const standardPrice = seats.find((s) => s.category === "STANDARD")?.price || 0;
  const budgetPrice = seats.find((s) => s.category === "BUDGET")?.price || 0;

  return (
    <div>
      <div className="mb-6 text-center">
        <div className="w-2/3 mx-auto h-1.5 bg-gradient-to-r from-transparent via-gray-400 to-transparent rounded-full mb-2 opacity-60" />
        <p className="text-gray-600 text-xs tracking-widest uppercase font-medium">S C R E E N</p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-5">
        {[
          { cls: "bg-yellow-400 border-yellow-300", label: "Selected" },
          { cls: "bg-purple-900 border-purple-700", label: `Premium ₹${Math.round(premiumPrice / 100)}` },
          { cls: "bg-green-900 border-green-700", label: `Standard ₹${Math.round(standardPrice / 100)}` },
          { cls: "bg-blue-950 border-blue-800", label: `Budget ₹${Math.round(budgetPrice / 100)}` },
          { cls: "bg-orange-950 border-orange-800", label: "Held" },
          { cls: "bg-gray-800 border-gray-700", label: "Taken" },
        ].map((item) => (
          <span key={item.label} className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className={`w-4 h-4 rounded-sm border ${item.cls}`} />
            {item.label}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {rows.map((row) => (
            <div key={row} className="flex items-center gap-1 mb-1 justify-center">
              <span className="w-5 text-center text-xs text-gray-600 font-bold shrink-0">{row}</span>
              <div className="flex gap-1">
                {cols.map((col) => {
                  const seat = getSeat(row, col);
                  if (!seat) return <div key={col} className="w-7 h-7 shrink-0" />;
                  return (
                    <button
                      key={col}
                      onClick={() => (isClickable(seat) ? onToggle(seat.id) : undefined)}
                      disabled={!isClickable(seat)}
                      title={`${seat.label} — ${seat.category} — ₹${Math.round(seat.price / 100)} — ${seat.status}`}
                      className={`w-7 h-7 rounded text-xs border transition-all shrink-0 font-medium ${getSeatClass(seat)}`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
              <span className="w-5 text-center text-xs text-gray-600 font-bold shrink-0">{row}</span>
            </div>
          ))}
          <div className="flex justify-center mt-1">
            <div className="w-5 shrink-0" />
            <div className="flex gap-1">
              {cols.map((col) => (
                <div key={col} className="w-7 text-center text-xs text-gray-700">
                  {col}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
