import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "RefundIQ — AI Refund Copilot",
  description: "Clarity before every click. Decision-support for Customer Care agents.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="font-sans bg-gray-950 text-white min-h-screen antialiased">
        <div className="flex min-h-screen">
          <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">
            <div className="p-4 border-b border-gray-800">
              <h1 className="font-bold text-red-500 text-lg">
                RefundIQCopilot
              </h1>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              <Link
                href="/"
                className="block px-3 py-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
              >
                Queue
              </Link>
              <Link
                href="/audit"
                className="block px-3 py-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
              >
                Audit Log
              </Link>
            </nav>
            <div className="p-4 border-t border-gray-800">
              <p className="text-xs text-gray-500">Powered by RefundIQ</p>
            </div>
          </aside>
          <main className="flex-1 flex flex-col min-w-0">
            <header className="h-14 border-b border-gray-800 flex items-center justify-end px-6 gap-4 shrink-0">
              <span className="text-sm text-gray-400">Agent: Sarah M.</span>
              <button
                type="button"
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
                aria-label="Notifications"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </button>
            </header>
            <div className="flex-1 overflow-auto p-6">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
