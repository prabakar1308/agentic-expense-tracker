import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Agentic Expense Tracker',
  description: 'Personal expense & activity agent',
};

import { Navbar } from '../components/Navbar';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground">
        <Navbar />
        <main className="mx-auto max-w-5xl p-6 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}
