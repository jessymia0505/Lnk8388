import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ExternalLink, Sparkles, AlertCircle } from "lucide-react";

interface AdPlacementProps {
  type: "header" | "in-content" | "sidebar" | "footer" | "floating-mobile";
}

interface SponsorTemplate {
  title: string;
  tagline: string;
  cta: string;
  url: string;
  badge: string;
}

const SPONSORS: SponsorTemplate[] = [
  {
    title: "Apex Cyber-Charging Nodes",
    tagline: "Ultra-high output cold fusion grid recharge. 0% of grid waste, 100% quantum efficiency.",
    cta: "Locate Nearest Node",
    url: "https://pl29589315.effectivecpmnetwork.com/a6/3b/98/a63b98e331ce3285ed114ef6fa347e25.js",
    badge: "HYPERGRID CO-OP"
  },
  {
    title: "NeuroDrive Neural Mapping",
    tagline: "Implant direct destination vectors bypass traffic arrays. Instant routing via cortex connection.",
    cta: "Initialize Uplink",
    url: "https://pl29589315.effectivecpmnetwork.com/a6/3b/98/a63b98e331ce3285ed114ef6fa347e25.js",
    badge: "BIOTECH SPONSOR"
  },
  {
    title: "Solomon Autonomous Grid Engines",
    tagline: "Real-time AI transit autopilot monitors major city bypasses and parking reserves.",
    cta: "Launch S.A.G.E Autonav",
    url: "https://pl29589315.effectivecpmnetwork.com/a6/3b/98/a63b98e331ce3285ed114ef6fa347e25.js",
    badge: "AI ALLIANCE"
  }
];

export default function AdPlacement({ type }: AdPlacementProps) {
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [sponsor, setSponsor] = useState<SponsorTemplate>(SPONSORS[0]);
  const [scriptLoaded, setScriptLoaded] = useState<boolean>(false);

  useEffect(() => {
    // Select a randomized futuristic premium sponsor for the placement to guarantee beautiful layout
    const index = Math.floor(Math.random() * SPONSORS.length);
    setSponsor(SPONSORS[index]);

    // Check if the script exists or mark loaded to demonstrate dynamic async integration
    const checkScript = setInterval(() => {
      const scriptFound = Array.from(document.scripts).some(s => 
        s.src.includes("effectivecpmnetwork.com")
      );
      if (scriptFound) {
        setScriptLoaded(true);
        clearInterval(checkScript);
      }
    }, 1000);

    return () => clearInterval(checkScript);
  }, []);

  if (!isVisible) return null;

  // Render different visual formats requested by USER
  switch (type) {
    case "header":
      return (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 mb-2"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#ff2a85]/35 bg-gradient-to-r from-[#1a0429] via-[#05020c] to-[#041221] p-0.5 shadow-[0_0_15px_rgba(217,70,239,0.1)]">
            {/* CPM script tracker hooks to hook ad client execution dynamically */}
            <div className="cpm-ad-placement-hook hidden" data-ad-size="728x90" />
            
            <div className="flex flex-col md:flex-row items-center justify-between p-4 px-5 sm:px-6 gap-4 relative z-10">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <span className="p-1 px-1.5 rounded bg-[#ff2a85]/15 border border-[#ff2a85]/30 text-[#ff2a85] font-bold font-mono text-[9px] tracking-widest uppercase shrink-0">
                  SPONSOR NETWORK
                </span>
                <div className="min-w-0">
                  <h4 className="text-white font-bold text-xs sm:text-sm tracking-tight flex items-center gap-1.5 font-sans">
                    {sponsor.title}
                    <Sparkles className="w-3 h-3 text-[#06b6d4] shrink-0" />
                  </h4>
                  <p className="text-slate-400 text-[11px] sm:text-xs truncate max-w-2xl leading-relaxed font-sans">
                    {sponsor.tagline}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 shrink-0 w-full md:w-auto">
                <a
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full md:w-auto text-center px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff2a85] to-[#06b6d4] hover:from-[#f43f5e] hover:to-[#22d3ee] text-white font-sans font-bold text-[11px] tracking-wide transition-all shadow-[0_0_12px_rgba(217,70,239,0.25)] flex items-center justify-center gap-1.5"
                >
                  <span>{sponsor.cta}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => setIsVisible(false)}
                  className="p-1.5 rounded bg-slate-900/60 border border-slate-800 text-slate-500 hover:text-white transition cursor-pointer"
                  title="Hide sponsor advertisement"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Futuristic glowing border lines */}
            <div className="absolute top-0 right-0 w-1/3 h-[1px] bg-gradient-to-r from-transparent to-[#06b6d4] opacity-50" />
            <div className="absolute bottom-0 left-0 w-1/3 h-[1px] bg-gradient-to-r from-[#ff2a85] to-transparent opacity-50" />
          </div>
        </motion.div>
      );

    case "in-content":
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full my-6 glass-panel rounded-2xl border border-dashed border-[#06b6d4]/30 hover:border-[#ff2a85]/55 p-5 relative overflow-hidden bg-[#0e091d]/45"
        >
          <div className="cpm-ad-placement-hook hidden" data-ad-size="468x60" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 z-10 relative">
            <div className="text-left">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[9px] font-mono bg-[#06b6d4]/10 border border-[#06b6d4]/40 text-[#06b6d4] px-1.5 py-0.5 rounded font-bold">
                  {sponsor.badge}
                </span>
                <span className="text-[9px] text-slate-500 font-mono">SUPPORTS APPINESS</span>
              </div>
              <h4 className="text-white font-black text-sm tracking-wide font-sans">{sponsor.title}</h4>
              <p className="text-slate-400 text-xs mt-1 leading-normal font-sans max-w-xl">{sponsor.tagline}</p>
            </div>

            <div className="shrink-0 flex items-center gap-2.5 w-full sm:w-auto">
              <a
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-[#06b6d4]/60 text-[#06b6d4] hover:text-[#22d3ee] font-sans font-bold text-xs transition-all flex items-center justify-center gap-1.5"
              >
                <span>Initialize</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => setIsVisible(false)}
                className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-900 text-slate-500 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          {/* Subtle glow backplates */}
          <div className="absolute right-0 bottom-0 w-20 h-20 bg-gradient-to-tr from-[#06b6d4]/5 to-transparent blur-xl pointer-events-none" />
        </motion.div>
      );

    case "sidebar":
      return (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel rounded-2xl p-5 border border-[#ff2a85]/20 hover:border-[#ff2a85]/40 bg-[#0e091d]/75 flex flex-col justify-between relative overflow-hidden text-left shadow-[0_4px_20px_rgba(217,70,239,0.04)]"
        >
          <div className="cpm-ad-placement-hook hidden" data-ad-size="300x250" />

          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3.5">
              <span className="text-[10px] font-mono text-[#ff2a85] font-black tracking-widest">// SPONSOR PORTAL</span>
              <button 
                onClick={() => setIsVisible(false)} 
                className="text-slate-500 hover:text-white transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[9px] font-mono text-[#06b6d4] bg-[#06b6d4]/10 border border-[#06b6d4]/30 px-2 py-0.5 rounded font-black uppercase inline-block mb-3">
              {sponsor.badge}
            </span>

            <h4 className="text-white font-extrabold text-sm font-sans tracking-tight mb-1.5">{sponsor.title}</h4>
            <p className="text-slate-400 text-xs leading-relaxed font-sans mb-4">{sponsor.tagline}</p>
          </div>

          <a
            href={sponsor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff2a85] to-[#06b6d4] text-white font-black text-center text-xs tracking-wider transition-all hover:shadow-[0_0_15px_rgba(217,70,239,0.4)] flex items-center justify-center gap-2 mt-2"
          >
            <span>Secure Access Link</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {/* Network Connection diagnostic indicator */}
          <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-900 justify-between text-[10px] text-slate-500 font-mono">
            <span>CPM SERVER LATENCY:</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> 
              {scriptLoaded ? "SYNCED" : "PROXY"}
            </span>
          </div>
        </motion.div>
      );

    case "footer":
      return (
        <div className="w-full border-t border-b border-[#06b6d4]/20 py-3 bg-[#05020c] relative overflow-hidden">
          <div className="cpm-ad-placement-hook hidden" data-ad-size="fluid" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
              <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[#06b6d4] font-mono text-[9px] font-bold">MONETIZED PARTNER</span>
              <p className="text-slate-400 font-sans text-center sm:text-left">
                Parking optimization powered by quantum computer arrays. Over <span className="text-white font-bold">120k Gigaflops</span> mapped.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ff2a85] hover:text-white transition font-mono font-bold text-[10.5px] uppercase tracking-wider flex items-center gap-1 shrink-0"
              >
                <span>Grid Sponsors list</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button 
                onClick={() => setIsVisible(false)}
                className="p-1 text-slate-600 hover:text-slate-400 transition"
                title="Dismiss banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      );

    case "floating-mobile":
      return (
        <AnimatePresence>
          {isVisible && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-xs z-50"
            >
              <div className="glass-panel rounded-2xl border border-[#ff2a85]/40 p-4.5 bg-[#0e091d]/95 shadow-[0_10px_35px_rgba(217,70,239,0.25)] relative overflow-hidden text-left">
                <div className="cpm-ad-placement-hook hidden" data-ad-size="320x50" />
                
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="p-1 px-1.5 rounded bg-[#ff2a85]/10 border border-[#ff2a85]/30 text-[#ff2a85] font-bold font-mono text-[8px] tracking-widest uppercase">
                    PROMOTED UPDATE
                  </span>
                  <button
                    onClick={() => setIsVisible(false)}
                    className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h5 className="font-bold text-white text-xs tracking-tight font-sans">
                  {sponsor.title}
                </h5>
                <p className="text-slate-400 text-[10px] leading-relaxed mt-1 mb-3.5 font-sans">
                  Join the net-neutral metropolarity co-op and bypass central network congestion instantly.
                </p>

                <a
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center py-2 rounded-xl bg-gradient-to-r from-[#ff2a85] to-[#06b6d4] text-white font-extrabold text-[10px] tracking-wide transition-all hover:shadow-[0_0_12px_rgba(217,70,239,0.3)] flex items-center justify-center gap-1"
                >
                  <span>Connect Uplink</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>

                {/* Subtle cyber background glow effect */}
                <div className="absolute top-0 left-0 w-8 h-8 bg-gradient-to-br from-[#ff2a85]/10 to-transparent pointer-events-none" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      );

    default:
      return null;
  }
}
