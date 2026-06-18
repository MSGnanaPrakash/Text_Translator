import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Languages, Dices, Cpu } from 'lucide-react';

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen text-slate-200">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-600/20 rounded-xl border border-purple-500/30 text-purple-400">
              <Languages className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 text-lg leading-none tracking-tight block">
                LingoCraft
              </span>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase block mt-0.5">
                AI Translation Hub
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`
              }
            >
              <Languages className="w-4 h-4" />
              <span>Translator</span>
            </NavLink>
            
            <NavLink
              to="/random"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`
              }
            >
              <Dices className="w-4 h-4" />
              <span>String Gen</span>
            </NavLink>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-semibold text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-purple-400" />
              <span>RapidAPI Enabled</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/40 py-6 text-slate-500 text-xs">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <span>Powered by</span>
            <span className="font-semibold text-slate-400">Vite + React</span>
            <span>&</span>
            <span className="font-semibold text-slate-400">Tailwind CSS v4</span>
          </div>
          <div className="text-center sm:text-right">
            <span>Built with ❤️ for Tamil, Telugu, Hindi, and more.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
