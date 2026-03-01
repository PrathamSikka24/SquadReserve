import { getDb } from "./db";
import { v4 as uuidv4 } from "uuid";

export interface Seat {
  id: string;
  show_id: string;
  label: string;
  row_label: string;
  col_number: number;
  category: string;
  price: number;
  status: string;
}
export interface GroupSession {
  id: string;
  show_id: string;
  movie_title: string;
  orchestrator_id: string;
  orchestrator_name: string;
  created_at: number;
  expires_at: number;
  status: string;
}
export interface SessionMember {
  id: string;
  session_id: string;
  user_id: string;
  user_name: string;
  seat_id: string;
  payment_status: string;
  paid_at: number | null;
}
export interface Notification {
  id: string;
  user_id: string;
  session_id: string;
  message: string;
  amount: number;
  created_at: number;
  read: number;
}

export function buildNotificationMessage(
  movieTitle: string,
  amount: number,
  allMemberNames: string[],
  recipientName: string
): string {
  const rupees = Math.round(amount / 100);
  const others = allMemberNames.filter((n) => n !== recipientName);

  let friendString = "";
  if (others.length === 1) {
    friendString = ` with ${others[0]}`;
  } else if (others.length === 2) {
    friendString = ` with ${others[0]} and ${others[1]}`;
  } else if (others.length >= 3) {
    friendString = ` with ${others[0]}, ${others[1]}, and ${others.length - 2} other${others.length - 2 > 1 ? "s" : ""}`;
  }

  return `BookMyShow has requested you to pay ₹${rupees} for ${movieTitle}${friendString}.`;
}

export function getSeatsByShow(showId: string): Seat[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM seats WHERE show_id = ? ORDER BY row_label, col_number")
    .all(showId) as Seat[];
}

export function getSeatById(seatId: string): Seat | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM seats WHERE id = ?").get(seatId) as Seat | undefined;
}

export interface CreateSessionInput {
  showId: string;
  movieTitle: string;
  orchestratorId: string;
  orchestratorName: string;
  members: Array<{ userId: string; userName: string; seatId: string }>;
}

export function createGroupSession(input: CreateSessionInput): { sessionId: string; expiresAt: number } {
  const db = getDb();
  const sessionId = uuidv4();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + 480;

  const allMemberNames = input.members.map((m) => m.userName);

  const transact = db.transaction(() => {
    for (const member of input.members) {
      const seat = db
        .prepare("SELECT status, price FROM seats WHERE id = ?")
        .get(member.seatId) as { status: string; price: number } | undefined;
      if (!seat) throw new Error(`SEAT_NOT_FOUND: ${member.seatId}`);
      if (seat.status !== "AVAILABLE")
        throw new Error(`SEAT_CONFLICT: ${member.seatId} is no longer available`);
    }

    db.prepare(`
      INSERT INTO group_sessions (id, show_id, movie_title, orchestrator_id, orchestrator_name, created_at, expires_at, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE')
    `).run(
      sessionId,
      input.showId,
      input.movieTitle,
      input.orchestratorId,
      input.orchestratorName,
      now,
      expiresAt
    );

    for (const member of input.members) {
      const memberId = uuidv4();
      const seat = db.prepare("SELECT price FROM seats WHERE id = ?").get(member.seatId) as { price: number };

      db.prepare(`
        INSERT INTO session_members (id, session_id, user_id, user_name, seat_id, payment_status)
        VALUES (?, ?, ?, ?, ?, 'PENDING')
      `).run(memberId, sessionId, member.userId, member.userName, member.seatId);

      db.prepare(`UPDATE seats SET status = 'HELD' WHERE id = ?`).run(member.seatId);

      const message = buildNotificationMessage(input.movieTitle, seat.price, allMemberNames, member.userName);
      db.prepare(`
        INSERT INTO notifications (id, user_id, session_id, message, amount, created_at, read)
        VALUES (?, ?, ?, ?, ?, ?, 0)
      `).run(uuidv4(), member.userId, sessionId, message, seat.price, now);
    }
  });

  transact();
  return { sessionId, expiresAt };
}

export function getSessionById(sessionId: string): GroupSession | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM group_sessions WHERE id = ?").get(sessionId) as GroupSession | undefined;
}

export function getSessionMembers(
  sessionId: string
): (SessionMember & { seat_label: string; seat_price: number; seat_category: string })[] {
  const db = getDb();
  return db
    .prepare(`
    SELECT sm.*, s.label as seat_label, s.price as seat_price, s.category as seat_category
    FROM session_members sm
    JOIN seats s ON sm.seat_id = s.id
    WHERE sm.session_id = ?
  `)
    .all(sessionId) as (SessionMember & { seat_label: string; seat_price: number; seat_category: string })[];
}

export function confirmPayment(sessionId: string, userId: string): { success: boolean; error?: string } {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  const session = db.prepare("SELECT * FROM group_sessions WHERE id = ?").get(sessionId) as GroupSession | undefined;
  if (!session) return { success: false, error: "Session not found" };
  if (session.status === "CLOSED") return { success: false, error: "Session has expired" };
  if (now > session.expires_at) return { success: false, error: "Hold has expired" };

  const member = db
    .prepare("SELECT * FROM session_members WHERE session_id = ? AND user_id = ?")
    .get(sessionId, userId) as SessionMember | undefined;

  if (!member) return { success: false, error: "Member not found in session" };
  if (member.payment_status === "PAID") return { success: false, error: "Already paid" };

  db.transaction(() => {
    db.prepare("UPDATE session_members SET payment_status = 'PAID', paid_at = ? WHERE id = ?").run(now, member.id);
    db.prepare("UPDATE seats SET status = 'CONFIRMED' WHERE id = ?").run(member.seat_id);
  })();

  return { success: true };
}

export function expireSession(sessionId: string): { skipped: boolean; confirmed?: number; released?: number } {
  const db = getDb();

  const session = db.prepare("SELECT * FROM group_sessions WHERE id = ?").get(sessionId) as GroupSession | undefined;
  if (!session || session.status === "CLOSED") return { skipped: true };

  const members = db.prepare("SELECT * FROM session_members WHERE session_id = ?").all(sessionId) as SessionMember[];
  let confirmed = 0;
  let released = 0;

  db.transaction(() => {
    for (const member of members) {
      if (member.payment_status === "PAID") {
        db.prepare("UPDATE seats SET status = 'CONFIRMED' WHERE id = ?").run(member.seat_id);
        confirmed++;
      } else {
        db.prepare("UPDATE seats SET status = 'AVAILABLE' WHERE id = ?").run(member.seat_id);
        db.prepare("UPDATE session_members SET payment_status = 'EXPIRED' WHERE id = ?").run(member.id);
        released++;
      }
    }
    db.prepare("UPDATE group_sessions SET status = 'CLOSED' WHERE id = ?").run(sessionId);
  })();

  return { skipped: false, confirmed, released };
}

export function getNotificationsForUser(userId: string): Notification[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Notification[];
}

export function markNotificationRead(notifId: string): void {
  const db = getDb();
  db.prepare("UPDATE notifications SET read = 1 WHERE id = ?").run(notifId);
}
