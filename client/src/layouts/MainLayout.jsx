import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { AlertCircle } from 'lucide-react';
import { SAFETY_REMINDER } from '../utils/constants';

const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Top Universal Road Safety Advisory Strip */}
      <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-center text-xs font-semibold flex items-center justify-center gap-2">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-slate-900" />
        <span className="truncate max-w-4xl">{SAFETY_REMINDER}</span>
      </div>

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default MainLayout;
