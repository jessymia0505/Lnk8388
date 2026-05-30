import { Sparkles, Compass, Map, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface HeroProps {
  onFindParkingClick: () => void;
  availableSpotsCount: number;
}

export default function Hero({ onFindParkingClick, availableSpotsCount }: HeroProps) {
  return (
    <div className="relative overflow-hidden py-14 sm:py-20 border-b border-cyan-950/20">
      {/* Decorative Neon Orbs */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[300px] sm:w-[450px] h-[300px] sm:h-[450px] rounded-full bg-cyan-950/15 blur-[100px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/4 right-1/4 w-[250px] sm:w-[350px] h-[250px] sm:h-[350px] rounded-full bg-teal-950/15 blur-[90px] pointer-events-none animate-pulse" style={{ animationDelay: '2.5s' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        {/* Futury Startup Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/35 border border-cyan-500/20 text-cyan-400 hover:border-cyan-400/40 transition-colors cursor-pointer text-xs font-bold tracking-wider mb-6 mx-auto uppercase font-mono shadow-[0_0_15px_rgba(6,182,212,0.1)]"
        >
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse shrink-0" />
          <span>Metropolitan Parking Grid Online</span>
        </motion.div>

        {/* Big Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-sans font-black text-4xl sm:text-5xl lg:text-7xl text-white tracking-tight max-w-4xl mx-auto leading-[1.1] text-shadow"
        >
          Find Parking Spaces <br className="sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-teal-400">
            Instantly.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="font-sans text-slate-400 text-base sm:text-lg lg:text-xl max-w-2xl mx-auto mt-6 leading-relaxed"
        >
          Locate nearby parking spots, avoid traffic stress, and save time every day. Driven by live smart city grid telemetry.
        </motion.p>

        {/* CTA Container */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4.5"
        >
          <button
            onClick={onFindParkingClick}
            id="hero-find-parking-btn"
            className="w-full sm:w-auto px-8.5 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white font-extrabold tracking-wide hover:scale-[1.03] transition-all cursor-pointer text-sm shadow-[0_0_20px_rgba(6,182,212,0.4)]"
          >
            Find Parking Spot
          </button>
          
          <a
            href="#live-map"
            className="w-full sm:w-auto px-7.5 py-4 rounded-2xl bg-slate-900/40 hover:bg-slate-900/60 border border-cyan-900/30 hover:border-cyan-500/30 text-cyan-400 hover:text-cyan-300 font-bold transition-all text-center text-sm"
          >
            View Live Grid
          </a>
        </motion.div>

        {/* Metric dashboard cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto mt-16"
        >
          <div className="glass-panel rounded-2xl p-5 border border-cyan-950/40 text-left hover:border-cyan-900/40 hover:shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/20 text-cyan-400 border border-cyan-900/20 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-2xl font-mono font-black text-white">
                {availableSpotsCount}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">
                Spaces Vacant
              </span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-cyan-950/40 text-left hover:border-cyan-900/40 hover:shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-950/20 text-teal-300 border border-teal-900/20 shrink-0">
              <Map className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-2xl font-mono font-black text-white">
                6 Zones
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 block mt-0.5">
                Active Districts
              </span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-cyan-950/40 text-left hover:border-cyan-900/40 hover:shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-950/20 text-red-400 border border-red-900/20 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-2xl font-mono font-black text-white">
                Real-Time
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block mt-0.5">
                Bypass Traffic Warnings
              </span>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
