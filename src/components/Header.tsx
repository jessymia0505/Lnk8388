import { useState } from "react";
import { Menu, Bell, User, Check, Trash2, RotateCcw, MapPin, Radio, Compass } from "lucide-react";
import { Notification } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface HeaderProps {
  notifications: Notification[];
  onMarkRead: (id: string | "all") => void;
  onDeleteNotification: (id: string) => void;
  onToggleSidebar: () => void;
  secondsActive: number;
  interactionCount: number;
  hasInteracted: boolean;
  onResetApp: () => void;
  userLocation: string;
  onRequestLocation: () => void;
}

export default function Header({
  notifications,
  onMarkRead,
  onDeleteNotification,
  onToggleSidebar,
  secondsActive,
  interactionCount,
  hasInteracted,
  onResetApp,
  userLocation,
  onRequestLocation
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-cyan-950/40 px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
      {/* Left Action: menu trigger button */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          id="mobile-menu-btn"
          className="p-2 sm:p-2.5 rounded-xl bg-cyan-950/20 hover:bg-cyan-900/30 border border-cyan-900/40 text-cyan-400 hover:text-cyan-300 transition-all cursor-pointer shadow-lg shadow-cyan-950/50"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5.5 h-5.5" />
        </button>

        {/* Desktop display indicator for active stopwatch triggers, fulfilling sub-request: "Reset the app, once anyone do anything it will start counting" */}
        {hasInteracted ? (
          <div className="hidden lg:flex items-center gap-2 bg-[#022c22]/35 border border-[#14532d]/40 px-3 py-1 rounded-xl text-[10px] font-mono font-bold text-emerald-400">
            <span className="relative flex h-1.5 w-1.5 bg-emerald-500 rounded-full shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            </span>
            <span>LIVE OPERATIONAL CONSOLE: {formatTime(secondsActive)}</span>
            <span className="text-gray-600/60">|</span>
            <span>Triggers: {interactionCount}</span>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-900/50 border border-slate-800/40 px-3 py-1 rounded-xl text-[10px] font-mono font-medium text-slate-500">
            <Radio className="w-3 h-3 text-slate-600 animate-pulse" />
            <span>Telemetry Suspended (Awaiting event)</span>
          </div>
        )}
      </div>

      {/* Center: Brand title "ParkEasy" */}
      <div className="flex flex-col items-center select-none shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-cyan-400/30">
            <Compass className="w-5 h-5 text-white animate-spin-slow" />
          </div>
          <span className="font-sans font-black text-white text-lg sm:text-2xl tracking-tight bg-gradient-to-r from-cyan-400 via-sky-100 to-teal-400 bg-clip-text text-transparent">
            ParkEasy
          </span>
        </div>
        <span className="text-[9px] font-mono tracking-widest text-[#ff2a85] font-bold uppercase mt-0.5 select-none animate-pulse">Built by Lnk8388</span>
      </div>

      {/* Right Controls: Location icon + Notification Icon + Reset */}
      <div className="flex items-center gap-2 sm:gap-3.5 relative">
        {/* Reset App Trigger with neat glow */}
        <button
          onClick={onResetApp}
          title="Reset All Parking Bookings & Session Telemetry"
          className="p-2 px-2.5 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 hover:text-red-300 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold font-sans"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {/* Location GPS request Toggle button */}
        <button
          onClick={onRequestLocation}
          title={`Set Location: ${userLocation}`}
          className={`p-2 sm:p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border text-xs font-bold font-mono ${
            userLocation === "Default City"
              ? "bg-cyan-950/20 text-cyan-400 border-cyan-900/40 hover:bg-cyan-900/30"
              : "bg-teal-950/35 text-teal-300 border-teal-500/30 shadow-[0_0_15px_rgba(20,184,166,0.15)]"
          }`}
        >
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span className="hidden md:inline">{userLocation === "Default City" ? "GPS Link" : userLocation}</span>
        </button>

        {/* Notification Button & Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            id="header-notification-bell"
            className="p-2 sm:p-2.5 rounded-xl bg-cyan-950/20 hover:bg-cyan-900/30 border border-cyan-900/40 text-cyan-400 hover:text-cyan-300 transition-all cursor-pointer relative shadow-lg"
            aria-label="View Traffic Alerts & System Bookings"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
              </span>
            )}
          </button>

          {/* Notifications Popover */}
          <AnimatePresence>
            {showNotifications && (
              <>
                {/* Backdrop closer */}
                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-3 w-80 sm:w-96 glass-panel rounded-2xl border border-cyan-900/30 shadow-2xl p-4 z-40 max-h-[30rem] flex flex-col overflow-hidden"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-cyan-950/60">
                    <h3 className="font-sans font-bold text-white text-sm flex items-center gap-2">
                      <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <span>Metropolis Traffic Alerts</span>
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => onMarkRead("all")}
                        className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        Clear unread
                      </button>
                    )}
                  </div>

                  <div className="overflow-y-auto py-1 flex-1 divide-y divide-cyan-950/40 divide-dashed pr-1">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-slate-500 text-xs font-mono">
                        No recent active alerts. City corridors clear.
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          className={`py-3 flex gap-3 transition-colors ${
                            notif.read ? "opacity-60" : "bg-cyan-950/10 rounded-lg px-2"
                          }`}
                        >
                          <div className="mt-1 shrink-0">
                            <span className={`w-2.5 h-2.5 rounded-full inline-block ${
                              notif.type === "success" 
                                ? "bg-emerald-500" 
                                : notif.type === "traffic" 
                                ? "bg-red-500 border border-red-400" 
                                : "bg-cyan-400"
                            }`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start gap-2">
                              <h4 className={`font-sans text-xs font-bold leading-tight ${notif.read ? "text-slate-300" : "text-white"}`}>
                                {notif.title}
                              </h4>
                              <span className="font-mono text-[9px] text-slate-500 shrink-0">
                                {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 leading-normal font-sans">
                              {notif.message}
                            </p>
                            <div className="flex justify-end gap-3 mt-2">
                              {!notif.read && (
                                <button
                                  onClick={() => onMarkRead(notif.id)}
                                  className="p-1 px-1.5 rounded bg-cyan-950/40 text-cyan-400 hover:bg-cyan-900/40 text-[9.5px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" /> Mark Read
                                </button>
                              )}
                              <button
                                  onClick={() => onDeleteNotification(notif.id)}
                                  className="p-1 px-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/20 text-[9.5px] flex items-center gap-1 cursor-pointer"
                              >
                                  <Trash2 className="w-3 h-3" /> Dismiss
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Active operator badge */}
        <div className="hidden sm:flex items-center gap-1.5 p-1 rounded-full bg-cyan-950/20 border border-cyan-900/40">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-xs font-extrabold text-white">
            <User className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </header>
  );
}
