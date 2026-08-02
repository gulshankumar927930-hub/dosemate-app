'use client';

import React from 'react';
import './globals.css';
import { useAppStore } from '@/lib/store/useAppStore';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { NotificationSimulator } from '@/components/notifications/NotificationSimulator';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { largeText, highContrast, theme } = useAppStore();

  const classNames = [
    theme === 'dark' ? 'dark' : '',
    largeText ? 'large-text' : '',
    highContrast ? 'high-contrast' : '',
  ].join(' ');

  return (
    <html lang="en" className={classNames}>
      <head>
        <title>DoseMate — Offline Medicine Management</title>
        <meta name="description" content="Never miss a dose. Offline-first medication management, pill tracker, stock manager, and family profile manager." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </head>
      <body className="bg-slate-950 text-slate-100 min-h-screen pb-24 antialiased selection:bg-emerald-500 selection:text-slate-950">
        <NotificationSimulator />
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-4 sm:py-6">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
