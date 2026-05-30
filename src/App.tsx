import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Calendar,
  AlertTriangle,
  Compass,
  Heart,
  Sparkles,
  Clock,
  ArrowRight,
  Navigation,
  Check,
  RotateCcw,
  Info,
  X,
  Plus,
  Tv,
  Radio,
  Map
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import AdPlacement from "./components/AdPlacement";
import { ParkingSpot, TrafficAlert, CityTip, Notification, Reservation } from "./types";
import {
  INITIAL_PARKING_SPOTS,
  INITIAL_TRAFFIC_ALERTS,
  INITIAL_CITY_TIPS,
  INITIAL_NOTIFICATIONS
} from "./data";

export default function App() {
  // Navigation tabs: "dashboard" | "spots" | "reservations" | "traffic" | "advisor" | "tips font"
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // States
  const [parkingSpots, setParkingSpots] = useState<ParkingSpot[]>(() => {
    const saved = localStorage.getItem("parkeasy_spots");
    return saved ? JSON.parse(saved) : INITIAL_PARKING_SPOTS;
  });

  const [trafficAlerts, setTrafficAlerts] = useState<TrafficAlert[]>(INITIAL_TRAFFIC_ALERTS);
  
  const [cityTips, setCityTips] = useState<CityTip[]>(INITIAL_CITY_TIPS);
  
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem("parkeasy_notifications");
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const saved = localStorage.getItem("parkeasy_reservations");
    return saved ? JSON.parse(saved) : [];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("parkeasy_favorites");
    return saved ? JSON.parse(saved) : ["spot-1", "spot-4"]; // default pre-favorited
  });

  // User details
  const [userLocation, setUserLocation] = useState<string>("SF Downtown Link");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Interaction telemetry states (fulfilled from previous prompt requirement)
  const [interactionCount, setInteractionCount] = useState<number>(() => {
    const saved = localStorage.getItem("parkeasy_interactions");
    return saved ? Number(saved) : 0;
  });

  const [secondsActive, setSecondsActive] = useState<number>(() => {
    const saved = localStorage.getItem("parkeasy_seconds");
    return saved ? Number(saved) : 0;
  });

  const [hasInteracted, setHasInteracted] = useState<boolean>(() => {
    return localStorage.getItem("parkeasy_interacted") === "true";
  });

  // AI Assistant Form States
  const [aiDestination, setAiDestination] = useState<string>("");
  const [aiDuration, setAiDuration] = useState<number>(3);
  const [aiBudget, setAiBudget] = useState<number>(30);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<any | null>(null);

  // Modal reservation States
  const [selectedSpotForReserve, setSelectedSpotForReserve] = useState<ParkingSpot | null>(null);
  const [reserveDuration, setReserveDuration] = useState<number>(2);
  const [reservePlate, setReservePlate] = useState<string>("");

  // Map route indicator simulator state
  const [simulatedRouteSpot, setSimulatedRouteSpot] = useState<ParkingSpot | null>(null);
  const [showRouteModal, setShowRouteModal] = useState<boolean>(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState<boolean>(false);

  // Global ad monetization script loading asynchronous integration
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://pl29589315.effectivecpmnetwork.com/a6/3b/98/a63b98e331ce3285ed114ef6fa347e25.js";
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.onerror = () => {
       console.warn("Ad network script failed to load. Native optimization fallbacks are fully online.");
    };
    document.head.appendChild(script);
    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  // Side-effect persistence
  useEffect(() => {
    localStorage.setItem("parkeasy_spots", JSON.stringify(parkingSpots));
  }, [parkingSpots]);

  useEffect(() => {
    localStorage.setItem("parkeasy_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("parkeasy_reservations", JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem("parkeasy_favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Telemetry: increment seconds stopwatch if user did anything (interacted)
  useEffect(() => {
    if (!hasInteracted) return;
    const interval = setInterval(() => {
      setSecondsActive(prev => {
        const next = prev + 1;
        localStorage.setItem("parkeasy_seconds", String(next));
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [hasInteracted]);

  // Global triggers event listeners
  useEffect(() => {
    const handleGlobalUserAction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        localStorage.setItem("parkeasy_interacted", "true");
        // Push notification of countdown activation
        setNotifications(prev => [
          {
            id: `notif-telemetry-${Date.now()}`,
            title: "Grid Stopwatch Armed!",
            message: "User action detected. Session active tracking is initiated in real-time.",
            date: new Date().toISOString(),
            type: "info",
            read: false
          },
          ...prev
        ]);
      }
      setInteractionCount(prev => {
        const next = prev + 1;
        localStorage.setItem("parkeasy_interactions", String(next));
        return next;
      });
    };

    window.addEventListener("mousedown", handleGlobalUserAction);
    window.addEventListener("keydown", handleGlobalUserAction);

    return () => {
      window.removeEventListener("mousedown", handleGlobalUserAction);
      window.removeEventListener("keydown", handleGlobalUserAction);
    };
  }, [hasInteracted]);

  // Fetch live server-side spots on render
  useEffect(() => {
    fetchSpots();
  }, [searchTerm, typeFilter]);

  const fetchSpots = async () => {
    try {
      const response = await fetch(`/api/parking-spots?q=${encodeURIComponent(searchTerm)}&type=${typeFilter}`);
      if (response.ok) {
        const data = await response.json();
        setParkingSpots(data);
      }
    } catch (e) {
      console.warn("Express endpoint failed, using local simulation state:", e);
    }
  };

  const notify = (title: string, message: string, type: "info" | "success" | "warning" | "traffic") => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      date: new Date().toISOString(),
      type,
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleMarkRead = (id: string | "all") => {
    if (id === "all") {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } else {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Check geolocation API or simulated click
  const handleRequestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation(`${position.coords.latitude.toFixed(2)}°N, ${position.coords.longitude.toFixed(2)}°W`);
          notify("GPS Sync Active", `Connected to smart city grid at: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`, "success");
        },
        () => {
          setUserLocation("Metropolis West");
          notify("GPS Fallback Active", "Location simulated at Central Exchange terminal successfully.", "info");
        }
      );
    } else {
      setUserLocation("Metropolis West");
      notify("GPS Blocked", "Browsers GPS denied. Metropolis West assigned.", "warning");
    }
  };

  const toggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(prev => prev.filter(f => f !== id));
      notify("Favorite Removed", "Parking spot removed from your quick launch panel.", "info");
    } else {
      setFavorites(prev => [...prev, id]);
      notify("Spot Bookmarked", "Facility added to your dashboard favorites for instantaneous access.", "success");
    }
  };

  // Perform spot reservation
  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpotForReserve) return;
    
    // License plate validator (simple requirement)
    if (!reservePlate.trim()) {
      alert("Please specify your vehicle license plate for access gate barcode mapping!");
      return;
    }

    try {
      const resp = await fetch(`/api/parking-spots/${selectedSpotForReserve.id}/reserve`, {
        method: "POST"
      });
      
      let updatedSpot = { ...selectedSpotForReserve };
      if (resp.ok) {
        const body = await resp.json();
        if (body.success) {
          updatedSpot = body.spot;
        }
      } else {
        // Fallback simulated reservation check
        if (selectedSpotForReserve.availableSpaces <= 0) {
          alert("No spaces left in this zone!");
          return;
        }
        updatedSpot.availableSpaces -= 1;
      }

      // Update spot on local state
      setParkingSpots(prev => prev.map(s => s.id === updatedSpot.id ? updatedSpot : s));

      const cost = updatedSpot.pricePerHour * reserveDuration;
      const newReservation: Reservation = {
        id: `res-${Date.now()}`,
        spotId: updatedSpot.id,
        spotName: updatedSpot.name,
        durationHours: reserveDuration,
        startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cost,
        licensePlate: reservePlate.toUpperCase(),
        dateTimeReserved: new Date().toISOString()
      };

      setReservations(prev => [newReservation, ...prev]);
      notify(
        "Reservation Secured",
        `Spot booked successfully at ${updatedSpot.name} for ${reserveDuration} hrs. Gate barcode mapped to ${reservePlate.toUpperCase()}.`,
        "success"
      );

      setSelectedSpotForReserve(null);
      setReservePlate("");
      setActiveTab("reservations");
    } catch (err) {
      console.error("Reserving spot err:", err);
    }
  };

  const handleCancelReservation = (id: string, spotId: string) => {
    setReservations(prev => prev.filter(r => r.id !== id));
    // refund space
    setParkingSpots(prev => prev.map(s => {
      if (s.id === spotId && s.availableSpaces < s.totalSpaces) {
        return { ...s, availableSpaces: s.availableSpaces + 1 };
      }
      return s;
    }));
    notify("Reservation Voided", "Spot cleared and mapping deleted from the cloud entrance log.", "info");
  };

  // Perform AI Assist request to Express /api/parking-advisor
  const handleAskAIAdvisor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiDestination.trim()) return;

    setAiLoading(true);
    setAiResponse(null);

    try {
      const resp = await fetch("/api/parking-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: aiDestination,
          duration: aiDuration,
          maxBudget: aiBudget
        })
      });

      if (resp.ok) {
        const resData = await resp.json();
        setAiResponse(resData.advice);
        notify("AI Recommendations Rendered", "Gemini neural grid optimized your corridor mapping recommendation.", "success");
      } else {
        throw new Error("advisor non-ok status");
      }
    } catch (err) {
      // simulated advisor fallback
      console.warn("Express Gemini endpoint offline, rendering simulated neural prediction:", err);
      setTimeout(() => {
        // local simple matching
        const input = aiDestination.toLowerCase();
        let matched = parkingSpots[0];
        if (input.includes("mall") || input.includes("shop")) {
          matched = parkingSpots.find(s => s.type === "mall") || matched;
        } else if (input.includes("office") || input.includes("tech") || input.includes("work")) {
          matched = parkingSpots.find(s => s.type === "office") || matched;
        } else if (input.includes("event") || input.includes("arena") || input.includes("stadium")) {
          matched = parkingSpots.find(s => s.type === "event") || matched;
        }

        const fallback = {
          adviceText: `### **Futuristic Smart Recommendation**
We scanned matching coordinates for **"${aiDestination}"**.
          
We highly recommend reserving at **${matched.name}** at ${matched.address} (${matched.distance} distance).
- **Duration**: ${aiDuration} Hours
- **Price rate**: Free of charge (100% complimentary)
- **Total estimated cost**: Free (Within zero spending community policy!)
- **Recommended bypass**: AVOID Cyber Drive (Southbound) which is experiencing extreme bottleneck congestion. Recommend accessing via Mission Tech Bypass.
- **Conveniences**: Features EV charging ports and Covered deck.`,
          suggestedSpotId: matched.id,
          estimatedCost: 0
        };
        setAiResponse(fallback);
        setAiLoading(false);
        notify("Local Advisory Rendered", "Fallback parking recommendation rendered successfully.", "info");
      }, 700);
      return;
    }
    setAiLoading(false);
  };

  // Perform complete reset of user states and telemetry count
  const handleResetApp = () => {
    setShowResetConfirmModal(true);
  };

  const executeMainframeReset = async () => {
    localStorage.clear();
    
    // Post to express server memory reset
    try {
      await fetch("/api/reset", { method: "POST" });
    } catch (e) {
      console.warn("Server reset fail, bypassing server wipe:", e);
    }

    setParkingSpots(INITIAL_PARKING_SPOTS);
    setReservations([]);
    setFavorites(["spot-1", "spot-4"]);
    setNotifications([
      {
        id: `rst-notify-${Date.now()}`,
        title: "Mainframe Reset Completed",
        message: "Database arrays and stopwatch telemetry initialized back to Sleep status. Interact to launch recording.",
        date: new Date().toISOString(),
        type: "success",
        read: false
      }
    ]);
    setInteractionCount(0);
    setSecondsActive(0);
    setHasInteracted(false);
    setAiDestination("");
    setAiResponse(null);
    setActiveTab("dashboard");
    setShowResetConfirmModal(false);
    notify("Global Memory Cleaned", "ParkEasy systems successfully returned to fresh default levels.", "success");
  };

  // Simulated GPS Guidance directions
  const triggerNavigationDirections = (spot: ParkingSpot) => {
    setSimulatedRouteSpot(spot);
    setShowRouteModal(true);
    notify("Holographic Course Locked", `Displaying cybernetic navigational steps for ${spot.name}.`, "info");
  };

  const formatCost = (val: number) => `${val.toFixed(2)}`;

  // Find percentage available
  const getPercentageColor = (avail: number, total: number) => {
    const ratio = avail / total;
    if (ratio <= 0.1) return "bg-red-500 text-red-100 shadow-[0_0_12px_rgba(239,68,68,0.3)]";
    if (ratio <= 0.3) return "bg-yellow-500 text-yellow-950 shadow-[0_0_12px_rgba(234,179,8,0.2)]";
    return "bg-cyan-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(6,182,212,0.3)]";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-x-hidden cyber-grid selection:bg-cyan-500 selection:text-black">
      
      {/* Absolute futuristic ambient glow background grid highlights */}
      <div className="absolute top-0 right-0 w-80 sm:w-160 h-80 sm:h-160 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent pointer-events-none rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-0 w-80 sm:w-120 h-80 sm:h-120 bg-gradient-to-tr from-teal-500/10 via-transparent to-transparent pointer-events-none rounded-full blur-3xl" />

      {/* HEADER WIDGET */}
      <Header
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onDeleteNotification={handleDeleteNotification}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        secondsActive={secondsActive}
        interactionCount={interactionCount}
        hasInteracted={hasInteracted}
        onResetApp={handleResetApp}
        userLocation={userLocation}
        onRequestLocation={handleRequestLocation}
      />

      {/* MOBILE SIDEBAR PANEL */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-40 transition-opacity" onClick={() => setIsSidebarOpen(false)} />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-slate-950 border-r border-slate-800 p-6 z-50 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-cyan-950/40">
                  <div className="flex items-center gap-2">
                    <Compass className="w-6 h-6 text-cyan-400" />
                    <span className="font-sans font-black text-xl text-white">ParkEasy Menu</span>
                  </div>
                  <button onClick={() => setIsSidebarOpen(false)} className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-2.5">
                  {[
                    { id: "dashboard", label: "Control Center", icon: Compass },
                    { id: "spots", label: "Live Parking Map", icon: Map },
                    { id: "reservations", label: "Spot Reservations", icon: Calendar },
                    { id: "traffic", label: "Traffic Alerts", icon: AlertTriangle },
                    { id: "advisor", label: "AI Parking Assistant", icon: Sparkles },
                    { id: "tips", label: "Daily City Tips", icon: Info }
                  ].map((item) => {
                    const IconComp = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setIsSidebarOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center gap-3 font-medium transition-all ${
                          activeTab === item.id
                            ? "bg-gradient-to-r from-cyan-950/50 to-teal-950/50 border border-cyan-500/30 text-cyan-300"
                            : "hover:bg-slate-900/40 border border-transparent text-slate-400 hover:text-white"
                        }`}
                      >
                        <IconComp className="w-4.5 h-4.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Sidebar bottom stats info */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/60 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 font-mono">STOPW WATCH STATUS</span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${hasInteracted ? "bg-emerald-950 text-emerald-400" : "bg-slate-950 text-slate-500"}`}>
                    {hasInteracted ? "COUNTING" : "STANDBY"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Time Running:</span>
                  <span className="font-mono font-bold text-white">
                    {Math.floor(secondsActive / 60)}m {secondsActive % 60}s
                  </span>
                </div>
                <button
                  onClick={handleResetApp}
                  className="w-full mt-2 py-2 rounded-lg bg-red-950/20 hover:bg-red-900/20 border border-red-500/20 text-red-400 font-bold transition-all text-[11px] cursor-pointer"
                >
                  Mainframe Master Reset
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* HERO SECTION CONTAINER - HERO */}
      {activeTab === "dashboard" && (
        <Hero
          onFindParkingClick={() => setActiveTab("spots")}
          availableSpotsCount={parkingSpots.reduce((sum, spot) => sum + spot.availableSpaces, 0)}
        />
      )}

      {/* MAIN LAYOUT BLOCK */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Desktop tab selection array row */}
        <div className="hidden lg:flex items-center gap-2 mb-8 bg-slate-900/35 border border-cyan-950/30 p-1.5 rounded-2xl">
          {[
            { id: "dashboard", label: "Control Center", icon: Compass },
            { id: "spots", label: "Live Parking Grid", icon: Map },
            { id: "reservations", label: "My Reservations", icon: Calendar },
            { id: "traffic", label: "Traffic Alerts", icon: AlertTriangle },
            { id: "advisor", label: "AI Parking Assistant", icon: Sparkles },
            { id: "tips", label: "Daily City Tips", icon: Info }
          ].map((item) => {
            const IconComp = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`py-2 px-4.5 rounded-xl font-sans text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === item.id
                    ? "bg-gradient-to-r from-cyan-500/10 to-teal-500/10 border border-cyan-500/30 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                    : "hover:bg-slate-900 text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <IconComp className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Global Header Banner Ad Placement */}
        <AdPlacement type="header" />

        {/* Content Tabs Switcher */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            
            {/* 1. CONTROL CENTER / DASHBOARD VIEW */}
            {activeTab === "dashboard" && (
              <div className="space-y-8">
                
                {/* Dashboard grid */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  
                  {/* SEARCH AND FILTERS MINI BOX */}
                  <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 flex flex-col justify-between">
                    <div>
                      <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2 mb-2">
                        <Search className="w-5 h-5 text-cyan-400" />
                        <span>Smart Spot Search</span>
                      </h3>
                      <p className="text-xs text-slate-400 leading-normal mb-5">
                        Scan mall complexes, offices decks, event centers, or streets instantly.
                      </p>

                      <div className="space-y-4">
                        <div className="relative">
                          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="text"
                            placeholder="Type Mall, Broadway, EV charging..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs font-sans"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Category District</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { id: "all", label: "All Sectors" },
                              { id: "mall", label: "Malls" },
                              { id: "office", label: "Offices" },
                              { id: "event", label: "Events" },
                              { id: "street", label: "Streets" },
                              { id: "other", label: "Helix Hub" }
                            ].map((cat) => (
                              <button
                                key={cat.id}
                                onClick={() => setTypeFilter(cat.id)}
                                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all border text-center ${
                                  typeFilter === cat.id
                                    ? "bg-cyan-950/40 border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                                    : "bg-slate-950/50 border-slate-900 text-slate-500 hover:text-slate-300"
                                }`}
                              >
                                {cat.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab("spots");
                        fetchSpots();
                      }}
                      className="w-full mt-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-950/60 to-teal-950/60 hover:from-cyan-900 hover:to-teal-900 border border-cyan-500/30 hover:border-cyan-500/50 text-cyan-400 hover:text-cyan-300 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>Show Grid Grid Layout</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* MINI AI ADVISOR HELPER */}
                  <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-cyan-400" />
                          <span>AI Smart Planner</span>
                        </h3>
                        <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800/30 text-cyan-400">
                          Gemini 3.5
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-normal mb-5">
                        State your target destination. AI matches your preferred spot and avoids bad traffic.
                      </p>

                      <div className="space-y-3.5">
                        <input
                          type="text"
                          placeholder="e.g. Shopping near Horizon Retail Galleria"
                          value={aiDestination}
                          onChange={(e) => setAiDestination(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-sans"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-[9px] font-bold text-slate-500 pb-1 block uppercase">Hours:</span>
                            <select
                              value={aiDuration}
                              onChange={(e) => setAiDuration(Number(e.target.value))}
                              className="w-full p-2 rounded-xl glass-input text-xs"
                            >
                              <option value="1">1 Hour</option>
                              <option value="2">2 Hours</option>
                              <option value="3">3 Hours</option>
                              <option value="5">5 Hours</option>
                              <option value="8">8 Hours</option>
                            </select>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-500 pb-1 block uppercase">Vehicle Class:</span>
                            <select
                              className="w-full p-2 rounded-xl glass-input text-xs text-white"
                              defaultValue="Sedan"
                            >
                              <option value="Sedan">Sedan</option>
                              <option value="SUV">SUV/EV</option>
                              <option value="Compact">Compact</option>
                              <option value="Oversized">Oversized</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        setActiveTab("advisor");
                        handleAskAIAdvisor(e);
                      }}
                      className="w-full mt-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:scale-[1.01] text-white font-black text-xs transition-all shadow-md shadow-cyan-900/30 cursor-pointer"
                    >
                      Retrieve AI Recommendation
                    </button>
                  </div>

                  {/* TELEMETRY ENGINE MONITOR (FULFILLS resetting/tracking stopwatch prompt) */}
                  <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2">
                          <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span>Console Telemetry</span>
                        </h3>
                        {hasInteracted ? (
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-slate-500 inline-block"></span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 leading-normal mb-5">
                        Metropolis track count captures every tap and event timing parameters.
                      </p>

                      {hasInteracted ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-3 animate-float">
                            <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-900 text-center">
                              <span className="block text-slate-500 text-[9px] font-bold uppercase tracking-wider">Triggers Done</span>
                              <span className="text-2xl font-mono font-black text-white">{interactionCount}</span>
                            </div>
                            <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-900 text-center">
                              <span className="block text-slate-500 text-[9px] font-bold uppercase tracking-wider">Telemetry stopwatch</span>
                              <span className="text-2xl font-mono font-black text-emerald-400">
                                {Math.floor(secondsActive / 60).toString().padStart(2, "0")}:
                                {(secondsActive % 60).toString().padStart(2, "0")}
                              </span>
                            </div>
                          </div>

                          <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-[11px] text-slate-300">
                            Active stopwatch running. Triggered naturally when you perform clicks, select areas, or write reservations.
                          </div>
                        </div>
                      ) : (
                        <div className="py-6 text-center space-y-3">
                          <Tv className="w-8 h-8 text-cyan-500/30 block mx-auto animate-pulse" />
                          <p className="text-xs text-slate-400 leading-normal max-w-[210px] mx-auto">
                            Stopwatch is sleeping. Simply perform any action (click/key) to trigger active recording!
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={handleResetApp}
                      className="w-full mt-4 py-2.5 rounded-xl bg-red-950/20 hover:bg-red-900/20 border border-red-500/20 text-red-100 hover:text-red-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      Clear Mainframe logs
                    </button>
                  </div>

                  {/* DESKTOP SIDEBAR AD PLACEMENT */}
                  <div className="hidden lg:block lg:col-span-1 h-full">
                    <AdPlacement type="sidebar" />
                  </div>

                </div>

                {/* IN-CONTENT COMPACT AD PLACEMENT */}
                <AdPlacement type="in-content" />

                {/* FAVORITES SPOT QUICK PANEL */}
                <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40">
                  <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2 mb-4">
                    <Heart className="w-5 h-5 text-red-400 shrink-0 fill-red-400/20" />
                    <span>Quick Launch Favorite Spots</span>
                  </h3>
                  
                  {favorites.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 font-sans">
                      Start bookmarking parking zones to access them immediately here.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {parkingSpots.filter(spot => favorites.includes(spot.id)).map(spot => (
                        <div key={spot.id} className="p-4 rounded-xl bg-slate-950/45 border border-[#083344] flex flex-col justify-between hover:border-cyan-500/30 transition-all">
                          <div className="pb-3">
                            <div className="flex items-center justify-between mb-1.5Packed">
                              <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400">
                                DISTRICT {spot.type}
                              </span>
                              <button onClick={() => toggleFavorite(spot.id)} className="text-red-400 hover:text-slate-400">
                                <Heart className="w-4 h-4 fill-red-400" />
                              </button>
                            </div>
                            <h4 className="font-bold text-white text-sm">{spot.name}</h4>
                            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                              <MapPin className="w-3 h-3 text-cyan-400" /> {spot.address}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-cyan-950/60 flex items-center justify-between">
                            <div>
                              <span className="block text-xs font-mono font-bold text-emerald-400">Complimentary</span>
                              <span className="text-[9px] text-slate-500 block">{spot.availableSpaces} of {spot.totalSpaces} vacant</span>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => triggerNavigationDirections(spot)}
                                className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400"
                                title="Get Directions Info"
                              >
                                <Navigation className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedSpotForReserve(spot);
                                }}
                                disabled={spot.availableSpaces === 0}
                                className="py-1 px-3.5 rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-300 font-bold text-[11px] disabled:opacity-45 cursor-pointer"
                              >
                                Book Spot
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* BOTTOM HALF MATRIX: TRAFFIC + TIPS SHIFT */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* TRAFFIC MINI WIDGET */}
                  <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-400 animate-bounce" />
                        <span>Metropolis Congestion alerts</span>
                      </h3>
                      <button
                        onClick={() => setActiveTab("traffic")}
                        className="text-xs text-cyan-400 font-bold flex items-center gap-1"
                      >
                        <span>Scan More</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {trafficAlerts.slice(0, 3).map(alert => (
                        <div key={alert.id} className="p-3.5 rounded-xl bg-slate-950/40 border border-[#0c1e2e] flex items-center justify-between gap-3">
                          <div className="space-y-1">
                            <span className="font-sans font-bold text-white text-xs">{alert.roadName}</span>
                            <p className="text-[11px] text-slate-400 font-sans leading-normal line-clamp-1">{alert.description}</p>
                            <span className="text-[9px] font-mono text-cyan-400">Alt: Bypassing via {alert.optimalAlternative}</span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-black block text-center ${
                              alert.status === "critical"
                                ? "bg-red-950/40 text-red-400 border border-red-900/50"
                                : alert.status === "heavy"
                                ? "bg-amber-950/40 text-amber-400 border border-amber-900/50"
                                : "bg-emerald-950/40 text-emerald-400 border border-emerald-900/50"
                            }`}>
                              {alert.status}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 block mt-1">{alert.speedMph} mph</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* DAILY TIPS MINI WIDGET */}
                  <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2">
                        <Info className="w-5 h-5 text-teal-400" />
                        <span>Metropolitan Transit Guidelines</span>
                      </h3>
                      <button
                        onClick={() => setActiveTab("tips")}
                        className="text-xs text-cyan-400 font-bold flex items-center gap-1"
                      >
                        <span>All Guidance</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-3">
                      {cityTips.slice(0, 2).map((tip, idx) => (
                        <div key={tip.id} className="p-4 rounded-xl bg-gradient-to-tr from-slate-950 to-teal-950/10 border border-[#083344] relative overflow-hidden">
                          <div className="absolute right-3 top-3 opacity-15">
                            <Sparkles className="w-8 h-8 text-teal-400" />
                          </div>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-950 text-teal-400 uppercase font-black">
                            {tip.category}
                          </span>
                          <h4 className="font-sans font-bold text-white text-xs mt-2">{tip.title}</h4>
                          <p className="text-[11px] text-slate-400 leading-normal mt-1">{tip.tip}</p>
                          <span className="text-[9px] font-mono text-slate-500 block mt-2.5">Issued by {tip.author}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 2. LIVE PARKING MAP / GRID VIEW */}
            {activeTab === "spots" && (
              <div className="space-y-6">
                
                {/* Search Bar filter */}
                <div className="glass-panel rounded-2xl p-4 sm:p-6 border border-cyan-950/40 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter spots by name, street, address, amenities..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs font-sans"
                    />
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
                    {[
                      { id: "all", label: "All Districts" },
                      { id: "mall", label: "Malls & Retail" },
                      { id: "office", label: "Office Decks" },
                      { id: "event", label: "Event Centers" },
                      { id: "street", label: "Street Bays" },
                      { id: "other", label: "Helix Terminal" }
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setTypeFilter(btn.id)}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
                          typeFilter === btn.id
                            ? "bg-cyan-950/50 border-cyan-400/40 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                            : "bg-slate-950/20 border-slate-900 text-slate-400 hover:text-white"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated live visual dashboard grid layout of empty slots */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  {/* Left segment map visual widget */}
                  <div className="lg:col-span-4 glass-panel rounded-2xl p-6 border border-cyan-950/40 relative">
                    <h3 className="font-sans font-bold text-white text-base mb-2 flex items-center gap-1.5">
                      <Compass className="w-5 h-5 text-cyan-400 animate-spin-slow" />
                      <span>Metropolis Holo-Map</span>
                    </h3>
                    <p className="text-xs text-slate-400 leading-normal mb-5">
                      Interactive digital vector map coordinates. Click any spot pinpoint relative status.
                    </p>

                    {/* Interactive Simulated Map Vector Board */}
                    <div className="aspect-square bg-slate-950 border border-cyan-950/40 rounded-xl relative overflow-hidden flex items-center justify-center">
                      <div className="absolute inset-0 bg-radial-gradient from-transparent to-slate-950" />
                      
                      {/* Grid Lines */}
                      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-20 pointer-events-none">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div key={i} className="border border-cyan-500/20" />
                        ))}
                      </div>

                      {/* Floating glowing radar circle */}
                      <div className="w-32 h-32 rounded-full border border-cyan-500/10 absolute animate-ping pointer-events-none" />
                      <div className="w-64 h-64 rounded-full border border-teal-500/5 absolute animate-pulse pointer-events-none" />

                      {/* Coordinates Pinpoints of Parking spots */}
                      {parkingSpots.map((spot, idx) => {
                        // Math positions in relative aspect square based on coordinates
                        const latOffset = ((spot.coordinates.lat - 37.77) / (37.80 - 37.77)) * 100;
                        const lngOffset = ((-122.39 - spot.coordinates.lng) / (-122.39 - -122.42)) * 100;

                        return (
                          <button
                            key={spot.id}
                            style={{
                              top: `${Math.max(12, Math.min(88, latOffset))}%`,
                              left: `${Math.max(12, Math.min(88, lngOffset))}%`
                            }}
                            onClick={() => {
                              notify("Holo Grid Scan", `Accessing parameters for ${spot.name}`, "info");
                              const targetEl = document.getElementById(`spot-card-${spot.id}`);
                              if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-full border cursor-pointer hover:scale-130 transition-all ${
                              spot.availableSpaces === 0 
                                ? "bg-red-500/40 border-red-500 text-red-200"
                                : spot.availableSpaces <= spot.totalSpaces * 0.2
                                ? "bg-amber-500/50 border-amber-500 text-amber-200"
                                : "bg-cyan-500/30 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.4)]"
                            }`}
                            title={spot.name}
                          >
                            <MapPin className="w-4 h-4" />
                          </button>
                        );
                      })}

                      {/* Static indicators */}
                      <div className="absolute top-4 left-4 bg-slate-950/80 px-2 py-1 rounded text-[9px] border border-[#083344] font-mono text-cyan-300">
                        GPS FEED: ACTIVE
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-1.5 text-[10px] text-slate-400 font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.4)]" />
                        <span>High Vacancy (Normal rates apply)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(234,179,8,0.4)]" />
                        <span>Low Vacancy (Congested levels)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <span>At Maximum Capacity</span>
                      </div>
                    </div>
                  </div>

                  {/* Right segment spots grid details */}
                  <div className="lg:col-span-8 space-y-4 max-h-[40rem] overflow-y-auto pr-1">
                    {parkingSpots.length === 0 ? (
                      <div className="py-24 text-center border border-slate-900 rounded-2xl bg-slate-950/20">
                        <AlertTriangle className="w-12 h-12 text-slate-600 block mx-auto mb-3 animate-pulse" />
                        <h4 className="font-bold text-white text-sm">No Parking Facilities Matched</h4>
                        <p className="text-slate-400 text-xs mt-1">Refine your query string or change the sector search parameters.</p>
                      </div>
                    ) : (
                      parkingSpots.map(spot => (
                        <div
                          key={spot.id}
                          id={`spot-card-${spot.id}`}
                          className="glass-panel rounded-2xl p-5 border border-cyan-950/40 hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.08)] flex flex-col md:flex-row items-center md:items-stretch justify-between gap-5 transition-all text-left"
                        >
                          <div className="flex flex-col justify-between space-y-3 flex-1 w-full">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono uppercase bg-cyan-950/60 px-2.5 py-1 rounded border border-cyan-900/40 text-cyan-400">
                                  {spot.type} Space
                                </span>
                                <span className="text-xs text-slate-500 font-mono italic">
                                  {spot.distance} distance
                                </span>
                              </div>
                              <h4 className="font-sans font-bold text-white text-lg mt-2">{spot.name}</h4>
                              <p className="text-xs text-slate-400 flex items-center gap-1 mt-1 leading-normal font-sans">
                                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                                <span>{spot.address}</span>
                              </p>
                            </div>

                            {/* Amenities Tag badges */}
                            <div className="flex flex-wrap gap-1">
                              {spot.amenities.map((amen, idx) => (
                                <span key={idx} className="text-[10px] bg-slate-950/60 text-slate-400 border border-slate-900 px-2 py-0.5 rounded-md">
                                  {amen}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Price metrics side segment */}
                          <div className="flex flex-row md:flex-col md:justify-between items-center md:items-end w-full md:w-48 shrink-0 border-t md:border-t-0 md:border-l border-cyan-950/60 pt-4 md:pt-0 md:pl-4">
                            
                            <div className="flex-1 md:flex-initial text-left md:text-right">
                              <span className="text-[10px] uppercase font-bold text-slate-500 block">Access Rate</span>
                              <span className="text-xl font-mono font-black text-emerald-400 leading-none">100% Free</span>
                              <div className="mt-2 text-xs">
                                <span className={`inline-block px-2.5 py-0.5 rounded font-mono font-bold text-[10px] ${getPercentageColor(spot.availableSpaces, spot.totalSpaces)}`}>
                                  {spot.availableSpaces} SF Vacant
                                </span>
                                <span className="text-[9px] text-slate-500 text-right block mt-0.5">{spot.totalSpaces} total units</span>
                              </div>
                            </div>

                            {/* Actions toggle buttons */}
                            <div className="flex gap-2 shrink-0 self-end">
                              <button
                                onClick={() => toggleFavorite(spot.id)}
                                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                                  favorites.includes(spot.id)
                                    ? "bg-red-950/35 border-red-500 text-red-400"
                                    : "bg-[#0b1329] border-cyan-950 text-slate-400 hover:text-white"
                                }`}
                                title="Add/Remove from favorites panel"
                              >
                                <Heart className={`w-4 h-4 ${favorites.includes(spot.id) ? "fill-red-400" : ""}`} />
                              </button>

                              <button
                                onClick={() => triggerNavigationDirections(spot)}
                                className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-400"
                                title="Get holographic navigation guidelines"
                              >
                                <Navigation className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedSpotForReserve(spot);
                                }}
                                disabled={spot.availableSpaces === 0}
                                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:opacity-40 text-slate-950 font-black text-xs rounded-xl shadow-[0_0_12px_rgba(6,182,212,0.2)] disabled:shadow-none hover:scale-[1.02] transition-all cursor-pointer"
                              >
                                Book
                              </button>
                            </div>

                          </div>
                        </div>
                      ))
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* 3. PARKING RESERVATION VIEW */}
            {activeTab === "reservations" && (
              <div className="space-y-6">
                
                <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 text-left">
                  <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2 mb-2">
                    <Calendar className="w-5 h-5 text-cyan-400" />
                    <span>My Smart Reservations Logs</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-normal mb-6">
                    We maintain your access barcode mappings securely on local transport arrays. Present these barcodes at terminal gate scanners.
                  </p>

                  {reservations.length === 0 ? (
                    <div className="py-20 text-center border-2 border-slate-900 border-dashed rounded-2xl">
                      <Clock className="w-10 h-10 text-slate-600 block mx-auto mb-3 animate-pulse" />
                      <h4 className="font-bold text-white text-sm">No Active Space Reservations</h4>
                      <p className="text-slate-400 text-xs mt-1">Book a spot near you from the Live Parking Grid to load access barcodes.</p>
                      <button
                        onClick={() => setActiveTab("spots")}
                        className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-extrabold text-xs cursor-pointer"
                      >
                        Browse Vacant spots
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
                      {reservations.map(res => (
                        <div key={res.id} className="p-5 rounded-2xl bg-slate-950/50 border border-[#083344] relative overflow-hidden flex flex-col justify-between">
                          
                          {/* Design highlight */}
                          <div className="absolute right-0 top-0 w-16 h-16 bg-gradient-to-bl from-cyan-500/10 to-transparent pointer-events-none" />

                          <div>
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">ACCESS CODE LOCKED</span>
                                <h4 className="font-extrabold text-white text-base mt-1 leading-tight">{res.spotName}</h4>
                              </div>
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950/60 border border-cyan-800 text-cyan-300">
                                ACTIVE COUPLING
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 bg-slate-950/80 p-3 rounded-xl border border-cyan-950/60 my-4 text-xs">
                              <div>
                                <span className="block text-slate-500 text-[9px] uppercase font-bold">Plate Code</span>
                                <span className="font-mono text-cyan-300 font-bold">{res.licensePlate}</span>
                              </div>
                              <div>
                                <span className="block text-slate-500 text-[9px] uppercase font-bold">Planned Duration</span>
                                <span className="font-mono text-white font-bold">{res.durationHours} Hours</span>
                              </div>
                              <div>
                                <span className="block text-slate-500 text-[9px] uppercase font-bold">Reservation Rate</span>
                                <span className="font-mono text-slate-300 font-bold">{res.startTime} mapped</span>
                              </div>
                              <div>
                                <span className="block text-slate-500 text-[9px] uppercase font-bold">Access Fee</span>
                                <span className="font-mono text-emerald-400 font-bold">100% Fully Free</span>
                              </div>
                            </div>
                          </div>

                          {/* Access code visual block */}
                          <div className="bg-white p-2.5 rounded-md flex items-center justify-center gap-1.5 mb-4 select-none shrink-0 w-max mx-auto shadow-lg shadow-cyan-950/40 opacity-90">
                            {Array.from({ length: 18 }).map((_, i) => (
                              <div
                                key={i}
                                style={{
                                  width: i % 3 === 0 ? '4px' : i % 2 === 0 ? '2px' : '1px',
                                  height: '24px'
                                }}
                                className="bg-slate-950"
                              />
                            ))}
                          </div>

                          <div className="pt-3 border-t border-cyan-950/60 flex justify-between items-center">
                            <span className="text-[10px] font-mono text-slate-500">
                              Booked {new Date(res.dateTimeReserved).toLocaleDateString()}
                            </span>
                            <button
                              onClick={() => handleCancelReservation(res.id, res.spotId)}
                              className="text-xs text-red-400 font-sans font-bold hover:text-red-300 hover:underline cursor-pointer"
                            >
                              Release Space / Refund
                            </button>
                          </div>

                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* 4. TRAFFIC ALERTS VIEW */}
            {activeTab === "traffic" && (
              <div className="space-y-6">
                
                <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 text-left">
                  <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <span>Metropolitan Road Congestion Index</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-normal mb-6">
                    Telemetry feeds generated continuously. Scan grid conditions to structure best routes below.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {trafficAlerts.map(alert => (
                      <div key={alert.id} className="p-5 rounded-xl bg-slate-950/50 border border-[#083344] flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2.5 mb-3">
                            <span className="font-sans font-black text-white text-sm">{alert.roadName}</span>
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-black uppercase border ${
                              alert.status === "critical"
                                ? "bg-red-950/30 border-red-900 text-red-400"
                                : alert.status === "heavy"
                                ? "bg-amber-950/30 border-amber-900 text-amber-400"
                                : alert.status === "moderate"
                                ? "bg-cyan-950/30 border-cyan-900 text-cyan-400"
                                : "bg-emerald-950/30 border-emerald-900 text-emerald-400"
                            }`}>
                              {alert.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed font-sans mt-3">{alert.description}</p>
                        </div>

                        <div className="pt-4 mt-4 border-t border-cyan-950/60 grid grid-cols-2 gap-3 text-xs flex-wrap font-sans">
                          <div>
                            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Speed Guide</span>
                            <span className="font-mono text-cyan-300 block font-bold mt-0.5">{alert.speedMph} MPH Velocity</span>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Alt Bypass Route</span>
                            <span className="text-white block font-semibold mt-0.5">{alert.optimalAlternative}</span>
                          </div>
                          <div className="col-span-2 pt-2 text-[10px] text-slate-400 italic">
                            Peak Bottlenecks: {alert.peakHours}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* 5. AI PARKING ASSISTANT ADVISOR VIEW */}
            {activeTab === "advisor" && (
              <div className="space-y-6">

                <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 text-left">
                  <div className="flex items-center gap-3.5 pb-4 border-b border-cyan-950/60 mb-6 flex-wrap justify-between">
                    <div>
                      <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-cyan-400" />
                        <span>AI Navigation Advisor (Gemini Grid Optimizer)</span>
                      </h3>
                      <p className="text-xs text-slate-400 leading-normal mt-1">
                        Utilizing deep Gemini-3.5-flash learning arrays to match spot amenities, distance vectors, and avoid major bypass jams.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleAskAIAdvisor} className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8">
                    <div className="md:col-span-6">
                      <label className="text-xs font-bold text-slate-400 block mb-2 uppercase tracking-wide">Where is your intended destination?</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Cinema near Broadway, shopping at Galleria, office near silicon tower"
                        value={aiDestination}
                        onChange={(e) => setAiDestination(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl glass-input text-xs font-sans"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="text-xs font-bold text-slate-400 block mb-2 uppercase tracking-wide">Stay Hours</label>
                      <select
                        value={aiDuration}
                        onChange={(e) => setAiDuration(Number(e.target.value))}
                        className="w-full p-3 rounded-xl glass-input text-xs"
                      >
                        <option value="1">1 Hour</option>
                        <option value="2">2 Hours</option>
                        <option value="3">3 Hours</option>
                        <option value="4">4 Hours</option>
                        <option value="6">6 Hours</option>
                        <option value="12">12 Hours</option>
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="text-xs font-bold text-slate-400 block mb-2 uppercase tracking-wide">Vehicle Type</label>
                      <select
                        className="w-full p-3 rounded-xl glass-input text-xs text-white"
                        defaultValue="Sedan"
                      >
                        <option value="Sedan">Sedan / Hatchback</option>
                        <option value="SUV">SUV / Crossover</option>
                        <option value="EV">Electric Vehicle (EV)</option>
                        <option value="Truck">Truck / Oversized</option>
                      </select>
                    </div>

                    <div className="md:col-span-12 flex justify-end">
                      <button
                        type="submit"
                        disabled={aiLoading}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-black tracking-wide hover:scale-[1.02] disabled:opacity-40 transition-all cursor-pointer text-xs"
                      >
                        {aiLoading ? "Querying Neural Grid Feed..." : "Retrieve Intelligent Mapping Optimizer"}
                      </button>
                    </div>
                  </form>

                  {/* Recommendations response display box */}
                  <AnimatePresence>
                    {aiResponse && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 rounded-2xl bg-slate-950/80 border border-cyan-800/40 relative overflow-hidden"
                      >
                        {/* Title bar */}
                        <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono mb-4 border-b border-cyan-950/40 pb-3 uppercase font-bold tracking-widest">
                          <Compass className="w-4 h-4 animate-spin-slow" />
                          <span>MAPPED REPORT • RETRIEVED INTELLIGENT TELEMETRY</span>
                        </div>

                        {/* Rendering paragraph text formatting */}
                        <div className="text-slate-300 text-xs leading-relaxed space-y-3 font-sans break-words whitespace-pre-wrap">
                          {aiResponse.adviceText}
                        </div>

                        {/* Matched target action panel */}
                        {aiResponse.suggestedSpotId && (
                          <div className="mt-6 pt-5 border-t border-cyan-950/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                              <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">AI RECOMMEND FACILITY COUPLED:</span>
                              <span className="text-white text-sm font-bold font-sans">
                                {parkingSpots.find(s => s.id === aiResponse.suggestedSpotId)?.name || "Facility Recommended"}
                              </span>
                            </div>

                            <div className="flex gap-2">
                              {parkingSpots.find(s => s.id === aiResponse.suggestedSpotId) && (
                                <>
                                  <button
                                    onClick={() => toggleFavorite(aiResponse.suggestedSpotId)}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-red-400"
                                    title="Add/Remove favorite index"
                                  >
                                    <Heart className={`w-4 h-4 ${favorites.includes(aiResponse.suggestedSpotId) ? "fill-red-400" : ""}`} />
                                  </button>
                                  <button
                                    onClick={() => triggerNavigationDirections(parkingSpots.find(s => s.id === aiResponse.suggestedSpotId)!)}
                                    className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400"
                                    title="Navigation mapping details"
                                  >
                                    <Navigation className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      const spot = parkingSpots.find(s => s.id === aiResponse.suggestedSpotId);
                                      if (spot) setSelectedSpotForReserve(spot);
                                    }}
                                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-black text-xs shadow-md shadow-cyan-900/30 cursor-pointer"
                                  >
                                    Book Spot Now
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

              </div>
            )}

            {/* 6. DAILY CITY TIPS VIEW */}
            {activeTab === "tips" && (
              <div className="space-y-6">
                
                <div className="glass-panel rounded-2xl p-6 border border-cyan-950/40 text-left">
                  <h3 className="font-sans font-bold text-white text-lg flex items-center gap-2 mb-2">
                    <Info className="w-5 h-5 text-teal-400" />
                    <span>Smart City Driving & Parking Guidelines</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-normal mb-8">
                    Created and verified by transit authorities to decrease carbon loads and optimize Metropolarity driving efficiency.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {cityTips.map(tip => (
                      <div key={tip.id} className="p-6 rounded-2xl bg-slate-950/50 border border-[#083344] hover:border-cyan-500/20 transition-all flex flex-col justify-between relative overflow-hidden">
                        <div>
                          <span className={`text-[10px] font-mono uppercase font-black px-2.5 py-1 rounded border ${
                            tip.category === "driving"
                              ? "bg-cyan-950/30 border-cyan-900 text-cyan-400"
                              : tip.category === "fuel"
                              ? "bg-emerald-950/30 border-emerald-900 text-emerald-400"
                              : "bg-amber-950/30 border-amber-900 text-amber-400"
                          }`}>
                            {tip.category}
                          </span>
                          <h4 className="font-sans font-extrabold text-white text-base mt-4">{tip.title}</h4>
                          <p className="text-xs text-slate-300 leading-relaxed mt-2.5">{tip.tip}</p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 block mt-5">Verified authority: {tip.author}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </motion.div>
        </AnimatePresence>

      </main>

      {/* GLOBAL FOOTER AD PLACEMENT */}
      <AdPlacement type="footer" />

      {/* FOOTER BAR */}
      <footer className="w-full mt-24 border-t border-cyan-950/40 py-8 bg-slate-950/90 text-center text-xs font-sans text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ParkEasy Smart-City Grid. <span className="text-[#ff2a85] font-extrabold">Built by Lnk8388</span>. All security telemetry parameters active.</p>
          <div className="flex gap-4 text-[10px] font-mono">
            <span className="text-cyan-500/60 font-bold">Mainframe active stopwatch parameters: {secondsActive} sec</span>
            <span className="text-slate-600 font-bold">•</span>
            <span className="text-teal-400/60 font-bold">Total triggers registered: {interactionCount}</span>
          </div>
        </div>
      </footer>

      {/* ACCESS RESERVATION INPUT POPUP MODAL */}
      <AnimatePresence>
        {selectedSpotForReserve && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSpotForReserve(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md glass-panel rounded-2xl border border-cyan-500/35 overflow-hidden shadow-2xl z-50 p-6 text-left"
            >
              <div className="flex justify-between items-center pb-3 border-b border-cyan-950/60">
                <div>
                  <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest leading-none">Access mapping slot</span>
                  <h3 className="font-sans font-black text-white text-base leading-snug mt-1">Book Space: {selectedSpotForReserve.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedSpotForReserve(null)}
                  className="p-1 px-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleReserveSubmit} className="space-y-4 pt-4">
                
                <div className="bg-cyan-950/15 border border-cyan-900/30 p-3 rounded-xl text-xs flex justify-between items-center text-slate-300">
                  <span>Access Rate:</span>
                  <span className="font-mono font-bold text-emerald-400">Complimentary</span>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1.5 uppercase">License plate barcode Mapping</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 7XYZ99 (Requires mapping entry)"
                    value={reservePlate}
                    onChange={(e) => setReservePlate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono uppercase"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Your vehicle plate acts as the physical RFID entry code at Metropolarity gate scanners.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1.5 uppercase">Select Intended Hours duration</label>
                  <select
                    value={reserveDuration}
                    onChange={(e) => setReserveDuration(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl glass-input text-xs"
                  >
                    {[1, 2, 3, 4, 6, 8, 12, 18, 24].map(h => (
                      <option key={h} value={h}>{h} {h === 1 ? 'Hour' : 'Hours'}</option>
                    ))}
                  </select>
                </div>

                {/* Live total cost calculations */}
                <div className="pt-2 flex justify-between items-center border-t border-cyan-950/60 text-xs">
                  <span className="text-slate-400 uppercase font-bold text-[10px]">Total cost allocation:</span>
                  <span className="text-xl font-mono font-black text-emerald-400">
                    Free of charge
                  </span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSpotForReserve(null)}
                    className="flex-1 py-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold hover:text-white font-sans text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-black hover:scale-[1.02] transition-all font-sans text-xs cursor-pointer"
                  >
                    Confirm & Secure Slot
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SIMULATED HOLOGRAPHIC ACCESS DIRECTIONS MODAL */}
      <AnimatePresence>
        {showRouteModal && simulatedRouteSpot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRouteModal(false)}
              className="absolute inset-0 bg-slate-955/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg glass-panel rounded-2xl border border-cyan-500/35 p-6 z-50 text-left"
            >
              <div className="flex justify-between items-center pb-3 border-b border-cyan-950/60 mb-4">
                <div>
                  <span className="text-[10.5px] font-mono text-cyan-400 uppercase font-black leading-none flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 animate-pulse" /> Live Telemetry Navigation Sync
                  </span>
                  <h3 className="font-sans font-black text-white text-base leading-tight mt-1.5">GPS Course: {simulatedRouteSpot.name}</h3>
                </div>
                <button
                  onClick={() => setShowRouteModal(false)}
                  className="p-1 px-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <div className="p-4 rounded-xl bg-slate-950 border border-cyan-950/60 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 rounded bg-cyan-950 text-cyan-400 shrink-0 font-bold font-mono text-[10px]">1</span>
                    <p className="text-slate-300">Head North on **Market Access Highway** toward Downtown sector. (0.3 miles)</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 rounded bg-cyan-950 text-cyan-400 shrink-0 font-bold font-mono text-[10px]">2</span>
                    <p className="text-slate-300">**By-Pass Alert**: Turn left onto *Broadway Boulevard* to bypass highly congested Cyber Drive Southbound corridor delays.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 rounded bg-cyan-950 text-cyan-400 shrink-0 font-bold font-mono text-[10px]">3</span>
                    <p className="text-slate-300">Enter **{simulatedRouteSpot.address}** ramp on your right. Access gate scanner will scan mapped license code immediately.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-950/15 border border-emerald-900/20 text-[11px] text-emerald-400 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0 animate-pulse" />
                  <span>Real-time coordinates synced to instrument cluster. Safe driving, operator!</span>
                </div>

                <button
                  onClick={() => setShowRouteModal(false)}
                  className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Confirm Mapping Locked
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MAINFRAME MASTER RESET CONFIRMATION MODAL */}
      <AnimatePresence>
        {showResetConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResetConfirmModal(false)}
              className="absolute inset-0 bg-slate-905/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md glass-panel rounded-2xl border border-red-500/30 p-6 z-50 text-left"
            >
              <div className="flex justify-between items-center pb-3 border-b border-red-950/60 mb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1 px-1.5 rounded bg-red-950/50 text-red-400 shrink-0 font-bold font-mono text-[10px]">⚠️ SYSTEM ALERT</span>
                  <h3 className="font-sans font-black text-white text-base leading-tight">Master Mainframe Wipe</h3>
                </div>
                <button
                  onClick={() => setShowResetConfirmModal(false)}
                  className="p-1 px-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                <p className="text-slate-300 leading-relaxed">
                  You are initiating a <span className="text-red-400 font-bold">Mainframe Master Reset</span>. This action is irreversible. 
                  It will instantly purge:
                </p>
                
                <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
                  <li>Your active simulated parking slot reservations.</li>
                  <li>Bookmarked favorites (Favorites list returns to downtown defaults).</li>
                  <li>Real-time telemetry stopwatch active tracking logs.</li>
                  <li>All parameters synchronized with the Cloud server runtime registry.</li>
                </ul>

                <p className="text-slate-400 text-[11px] bg-red-950/10 p-2.5 rounded border border-red-950/30">
                  Are you absolutely sure you want to restore the entire metropolarity environment?
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => setShowResetConfirmModal(false)}
                    className="py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Abort Directive
                  </button>
                  <button
                    onClick={executeMainframeReset}
                    className="py-3 rounded-xl bg-red-950 hover:bg-red-900 text-red-100 font-black text-xs transition border border-red-500/40 hover:border-red-500/80 cursor-pointer"
                  >
                    Execute Wipe
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GLOBAL DISMISSIBLE FLOATING MOBILE AD PLACEMENT */}
      <AdPlacement type="floating-mobile" />

    </div>
  );
}
