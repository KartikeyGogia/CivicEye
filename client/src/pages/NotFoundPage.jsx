import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="max-w-md mx-auto py-16 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">404</h1>
      <h2 className="text-base font-bold text-slate-700">Page Not Found</h2>
      <p className="text-xs text-slate-500 max-w-sm mx-auto">
        The route you are looking for does not exist or has been moved within Civic Eye.
      </p>
      <div className="pt-4 flex justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-civic-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-civic-700 transition"
        >
          <Home className="w-4 h-4" /> Go to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
