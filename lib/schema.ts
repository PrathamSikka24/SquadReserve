import type Database from "better-sqlite3";
import movies from "../data/movies.json";

export function initializeSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS seats (
      id TEXT PRIMARY KEY,
      show_id TEXT NOT NULL,
      label TEXT NOT NULL,
      row_label TEXT NOT NULL,
      col_number INTEGER NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      status TEXT DEFAULT 'AVAILABLE'
    );

    CREATE TABLE IF NOT EXISTS group_sessions (
      id TEXT PRIMARY KEY,
      show_id TEXT NOT NULL,
      movie_title TEXT NOT NULL,
      orchestrator_id TEXT NOT NULL,
      orchestrator_name TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      status TEXT DEFAULT 'ACTIVE'
    );

    CREATE TABLE IF NOT EXISTS session_members (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES group_sessions(id),
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      seat_id TEXT NOT NULL REFERENCES seats(id),
      payment_status TEXT DEFAULT 'PENDING',
      paid_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      message TEXT NOT NULL,
      amount INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      read INTEGER DEFAULT 0
    );
  `);

  const existingSeats = db.prepare("SELECT COUNT(*) as count FROM seats").get() as { count: number };
  if (existingSeats.count === 0) {
    const insertSeat = db.prepare(`
      INSERT INTO seats (id, show_id, label, row_label, col_number, category, price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'AVAILABLE')
    `);

    const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
    const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    const seedAll = db.transaction(() => {
      for (const movie of movies) {
        for (const show of movie.shows) {
          for (const row of rows) {
            for (const col of cols) {
              const seatId = `${show.id}_${row}${col}`;
              const label = `${row}${col}`;
              const category = ["A", "B"].includes(row)
                ? "PREMIUM"
                : ["C", "D", "E"].includes(row)
                  ? "STANDARD"
                  : "BUDGET";
              const price =
                category === "PREMIUM"
                  ? movie.seatPrice + 15000
                  : category === "STANDARD"
                    ? movie.seatPrice
                    : movie.seatPrice - 15000;
              insertSeat.run(seatId, show.id, label, row, col, category, price);
            }
          }
        }
      }
    });
    seedAll();
    console.log("[DB] Seats seeded successfully.");
  }
}
