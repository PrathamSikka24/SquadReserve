"use client";

import { useState } from "react";

type Contact = { id: string; name: string; phone: string; upi: string };

interface Props {
  contacts: Contact[];
  selected: Contact[];
  onChange: (contacts: Contact[]) => void;
  max?: number;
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
  "bg-cyan-600",
  "bg-rose-600",
  "bg-indigo-600",
  "bg-emerald-600",
];

function getColor(id: string) {
  const num = parseInt(id.replace(/\D/g, "") || "0");
  return AVATAR_COLORS[num % AVATAR_COLORS.length];
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ContactPicker({ contacts, selected, onChange, max = 7 }: Props) {
  const [search, setSearch] = useState("");

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  const toggle = (contact: Contact) => {
    const isSelected = selected.some((s) => s.id === contact.id);
    if (isSelected) {
      onChange(selected.filter((s) => s.id !== contact.id));
    } else {
      if (selected.length >= max) return;
      onChange([...selected, contact]);
    }
  };

  return (
    <div>
      <h3 className="font-bold text-xl mb-1">Select Friends</h3>
      <p className="text-gray-400 text-sm mb-4">
        Add up to {max} friends. Each person pays for their own seat.
      </p>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-gray-900 rounded-xl border border-gray-800 min-h-12">
          {selected.map((c) => (
            <span
              key={c.id}
              className="flex items-center gap-1.5 bg-gray-800 border border-gray-700 rounded-full pl-1 pr-2 py-1"
            >
              <span
                className={`${getColor(c.id)} w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold`}
              >
                {initials(c.name)[0]}
              </span>
              <span className="text-sm">{c.name.split(" ")[0]}</span>
              <button onClick={() => toggle(c)} className="text-gray-500 hover:text-red-400 text-xs ml-0.5">
                ✕
              </button>
            </span>
          ))}
          <span className="text-xs text-gray-600 self-center ml-1">
            {selected.length}/{max}
          </span>
        </div>
      )}

      <div className="relative mb-3">
        <span className="absolute left-3 top-3 text-gray-500 text-sm">🔍</span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or phone..."
          className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-9 pr-10 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-3 text-gray-500 hover:text-white">
            ✕
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {filtered.length === 0 && (
          <p className="text-center text-gray-600 py-8 text-sm">No contacts found</p>
        )}
        {filtered.map((contact) => {
          const isSelected = selected.some((s) => s.id === contact.id);
          const isDisabled = !isSelected && selected.length >= max;
          return (
            <button
              key={contact.id}
              onClick={() => toggle(contact)}
              disabled={isDisabled}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left
                ${isSelected ? "bg-red-950/40 border-red-600" : isDisabled ? "bg-gray-900/30 border-gray-800 opacity-40 cursor-not-allowed" : "bg-gray-900 border-gray-800 hover:border-gray-600 hover:bg-gray-850"}`}
            >
              <span
                className={`${getColor(contact.id)} w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0`}
              >
                {initials(contact.name)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{contact.name}</p>
                <p className="text-gray-500 text-xs">{contact.upi}</p>
              </div>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                ${isSelected ? "border-green-500 bg-green-500" : "border-gray-600"}`}
              >
                {isSelected && <span className="text-white text-xs">✓</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
