import { Activity, Sparkles } from 'lucide-react';

/**
 * Static Header Component.
 * Displays the App Title and Version.
 */
export const Header = () => (
  <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 rounded-3xl shadow-xl mb-8 p-8">
    <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
    <div className="relative z-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 shadow-inner">
            <Activity className="w-8 h-8 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center gap-2 tracking-tight">
              Lung<span className="text-cyan-200">AI</span>
            </h1>
            <p className="text-blue-100 text-sm mt-1 font-medium opacity-90">AI-Powered Chest X-Ray Analysis</p>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-sm">
          <span className="text-white text-sm font-semibold tracking-wide">v1.0.0</span>
        </div>
      </div>
    </div>
  </div>
);