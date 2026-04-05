import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
    <Toaster position="top-right"
      toastOptions={{
        style:{ background:'#1e293b', color:'#e2e8f0', border:'1px solid rgba(99,102,241,.3)', borderRadius:'12px' },
        success:{ iconTheme:{ primary:'#22c55e', secondary:'#fff' } },
        error:  { iconTheme:{ primary:'#ef4444', secondary:'#fff' } },
      }}
    />
  </BrowserRouter>
);
