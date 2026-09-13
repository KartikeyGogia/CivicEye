import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, AlertTriangle, ExternalLink } from 'lucide-react';
import { SAFETY_REMINDER, PRODUCT_TAGLINE } from '../utils/constants';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Safety Warning Banner */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3 text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
          <div className="text-xs space-y-1">
            <span className="font-bold block uppercase tracking-wider text-amber-400">
              Safety Advisory
            </span>
            <p className="text-amber-200/90 leading-relaxed">{SAFETY_REMINDER}</p>
            <p className="text-amber-400/80 text-[11px]">
              Civic Eye does not replace emergency 911 or immediate police dispatch. In case of active danger or injury, immediately dial emergency services.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-civic-500 flex items-center justify-center text-white">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-base font-black tracking-tight text-white">
                CIVIC<span className="text-civic-400">EYE</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              {PRODUCT_TAGLINE}
            </p>
            <p className="text-[11px] text-slate-500">
              Focused on Rash Driving, Accidents, Drunk Driving, Overspeeding, and Hit-and-Run incidents.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-white transition">
                  Incident Directory
                </Link>
              </li>
              <li>
                <Link to="/reports/new" className="hover:text-white transition">
                  Report an Incident
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition">
                  Citizen Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Incident Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Focus Categories
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Rash Driving</li>
              <li>• Accident</li>
              <li>• Drunk Driving</li>
              <li>• Overspeeding</li>
              <li>• Hit-and-Run</li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Civic Eye Platform. Built for safer, evidence-backed road networks.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
