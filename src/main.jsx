import React from 'react';
import ReactDOM from 'react-dom/client';
import { inject } from '@vercel/analytics'
inject()
import { ClerkProvider } from '@clerk/clerk-react';
import FocusVision from './pages/FocusVision';
import './globals.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <FocusVision />
    </ClerkProvider>
  </React.StrictMode>
);
