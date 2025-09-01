import React from 'react';
import './globals.css';
// Add these imports
import { NotificationContainer } from '../components/notifications';
import { useNotificationConnection } from '../hooks/useNotificationConnection';
import NotificationRoot from '../components/notifications/NotificationRoot';

export const metadata = {
  title: '2dots1line V7',
  description: 'Welcome to the new beginning.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {/* Global client-side notification boundary */}
        <NotificationRoot />
      </body>
    </html>
  );
}

// Inside your layout component, add:
function LayoutContent({ children }: { children: React.ReactNode }) {
  // Initialize notification connection
  useNotificationConnection();

  return (
    <>
      {children}
      {/* Add notification container */}
      <NotificationContainer position="top-right" maxNotifications={5} />
    </>
  );
}

// Update your main layout to use LayoutContent