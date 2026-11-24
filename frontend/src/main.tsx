import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App';
import './index.css';

// Filter out noise dari ekstensi browser pihak ketiga (seperti Grafana Faro telemetry)
if (typeof window !== 'undefined') {
  const origError = console.error;
  console.error = (...args: any[]) => {
    const msg = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
    if (
      msg.includes('Faro') ||
      msg.includes('@grafana/faro') ||
      msg.includes('Failed sending payload to the receiver')
    ) {
      return;
    }
    origError.apply(console, args);
  };
}

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "demo-client-id.apps.googleusercontent.com";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
);
