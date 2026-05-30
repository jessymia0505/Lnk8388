import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client Lazily/Optional
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API client initialized successfully inside ParkEasy.");
  } catch (error) {
    console.error("Failed to initialize Gemini API client:", error);
  }
} else {
  console.log("Gemini API key is missing or is placeholder. Using robust local heuristic simulation.");
}

// Memory Database for ParkEasy (simulated server-side state sync or resets)
let parkingSpots = [
  {
    id: "spot-1",
    name: "Neon Plaza Underground",
    type: "mall",
    address: "450 Cyber Drive, Downtown Area",
    pricePerHour: 0,
    distance: "0.2 miles",
    totalSpaces: 120,
    availableSpaces: 47,
    coordinates: { lat: 37.7836, lng: -122.4092 },
    amenities: ["Covered", "CCTV", "Handicap Access", "Restrooms", "Free City Services"]
  },
  {
    id: "spot-2",
    name: "Metropolis Event Center",
    type: "event",
    address: "88 Arena Way, West End",
    pricePerHour: 0,
    distance: "0.8 miles",
    totalSpaces: 350,
    availableSpaces: 12,
    coordinates: { lat: 37.7785, lng: -122.4145 },
    amenities: ["EV Charging", "CCTV", "Security Guard", "Oversized Seats", "100% Free Entry"]
  },
  {
    id: "spot-3",
    name: "Grid-Tech Offices Deck",
    type: "office",
    address: "101 Silicon Tower, Tech Avenue",
    pricePerHour: 0,
    distance: "1.1 miles",
    totalSpaces: 200,
    availableSpaces: 84,
    coordinates: { lat: 37.7891, lng: -122.4014 },
    amenities: ["EV Charging", "Covered", "CCTV", "Touchless In-Out", "Free Community Badge"]
  },
  {
    id: "spot-4",
    name: "Broadway Streetside Zone B",
    type: "street",
    address: "700 Broadway Street",
    pricePerHour: 0,
    distance: "0.4 miles",
    totalSpaces: 30,
    availableSpaces: 3,
    coordinates: { lat: 37.7862, lng: -122.4052 },
    amenities: ["Handicap Access", "App-Checkin Only", "Zero Cost Allocation"]
  },
  {
    id: "spot-5",
    name: "The Helix Central Hub",
    type: "other",
    address: "10 Main Exchange Circle",
    pricePerHour: 0,
    distance: "1.5 miles",
    totalSpaces: 151,
    availableSpaces: 109,
    coordinates: { lat: 37.7915, lng: -122.3985 },
    amenities: ["Covered", "CCTV", "EV Charging", "Free Valet Service"]
  },
  {
    id: "spot-6",
    name: "Horizon Retail Galleria",
    type: "mall",
    address: "1200 Market Street",
    pricePerHour: 0,
    distance: "0.6 miles",
    totalSpaces: 400,
    availableSpaces: 215,
    coordinates: { lat: 37.7818, lng: -122.4111 },
    amenities: ["EV Charging", "Handicap Access", "Restrooms", "CCTV", "No Parking Fees"]
  }
];

let trafficAlerts = [
  {
    id: "alert-1",
    roadName: "Cyber Drive (Southbound)",
    status: "critical",
    description: "Multi-vehicle accident near exit 4A. Two right lanes closed. Expect severe gridlock.",
    speedMph: 8,
    optimalAlternative: "Broadway Boulevard",
    peakHours: "08:00 AM - 10:30 AM"
  },
  {
    id: "alert-2",
    roadName: "Market Street (Eastbound)",
    status: "heavy",
    description: "High pedestrian flock near Galleria. Construction reducing capacity.",
    speedMph: 14,
    optimalAlternative: "Mission Tech Highway",
    peakHours: "12:00 PM - 02:00 PM"
  },
  {
    id: "alert-3",
    roadName: "Silicon Tower Expressway",
    status: "moderate",
    description: "Commute build-up. Solid velocity but decelerating.",
    speedMph: 32,
    optimalAlternative: "None required",
    peakHours: "04:30 PM - 06:30 PM"
  },
  {
    id: "alert-4",
    roadName: "Exchange Bypass Road",
    status: "clear",
    description: "Flowing fully inside speed limit guidelines. Excellent choice today.",
    speedMph: 45,
    optimalAlternative: "Primary route recommended",
    peakHours: "No congestion predicted"
  }
];

// Fallback logic for AI parking assistant when API is offline or key missing
const getFallbackAdvice = (dest: string, duration: number) => {
  const lowercaseDest = dest.toLowerCase();
  let recommended = parkingSpots[0]; // default
  
  if (lowercaseDest.includes("mall") || lowercaseDest.includes("shop") || lowercaseDest.includes("retail")) {
    recommended = parkingSpots.find(s => s.type === "mall") || recommended;
  } else if (lowercaseDest.includes("arena") || lowercaseDest.includes("event") || lowercaseDest.includes("show") || lowercaseDest.includes("stadium")) {
    recommended = parkingSpots.find(s => s.type === "event") || recommended;
  } else if (lowercaseDest.includes("office") || lowercaseDest.includes(" silicon") || lowercaseDest.includes("tech") || lowercaseDest.includes("work")) {
    recommended = parkingSpots.find(s => s.type === "office") || recommended;
  }

  return {
    adviceText: `Hello! Based on your target destination "${dest}" for a stay of ${duration} hours, here is your friendly city helper guide:
    
- **Recommendation**: Park at **${recommended.name}** Located at ${recommended.address} (${recommended.distance} away).
- **All-Access Status**: This facility is completely free. Book instantly without spending any credits.
- **Traffic Note**: Please look out for current road traffic congestions around the region. Avoid Cyber Drive (Southbound) near the center loop.
- **Bonus Smart Tip**: This facility offers amenities including: ${recommended.amenities.join(", ")}. Simply tap to lock your complimentary slot before arriving!`,
    suggestedSpotId: recommended.id,
    estimatedCost: 0
  };
};

/* --- REST API --- */

// Reset server-side memory
app.post("/api/reset", (req, res) => {
  parkingSpots = [
    {
      id: "spot-1",
      name: "Neon Plaza Underground",
      type: "mall",
      address: "450 Cyber Drive, Downtown Area",
      pricePerHour: 0,
      distance: "0.2 miles",
      totalSpaces: 120,
      availableSpaces: 47,
      coordinates: { lat: 37.7836, lng: -122.4092 },
      amenities: ["Covered", "CCTV", "Handicap Access", "Restrooms", "Free City Services"]
    },
    {
      id: "spot-2",
      name: "Metropolis Event Center",
      type: "event",
      address: "88 Arena Way, West End",
      pricePerHour: 0,
      distance: "0.8 miles",
      totalSpaces: 350,
      availableSpaces: 12,
      coordinates: { lat: 37.7785, lng: -122.4145 },
      amenities: ["EV Charging", "CCTV", "Security Guard", "Oversized Seats", "100% Free Entry"]
    },
    {
      id: "spot-3",
      name: "Grid-Tech Offices Deck",
      type: "office",
      address: "101 Silicon Tower, Tech Avenue",
      pricePerHour: 0,
      distance: "1.1 miles",
      totalSpaces: 200,
      availableSpaces: 84,
      coordinates: { lat: 37.7891, lng: -122.4014 },
      amenities: ["EV Charging", "Covered", "CCTV", "Touchless In-Out", "Free Community Badge"]
    },
    {
      id: "spot-4",
      name: "Broadway Streetside Zone B",
      type: "street",
      address: "700 Broadway Street",
      pricePerHour: 0,
      distance: "0.4 miles",
      totalSpaces: 30,
      availableSpaces: 3,
      coordinates: { lat: 37.7862, lng: -122.4052 },
      amenities: ["Handicap Access", "App-Checkin Only", "Zero Cost Allocation"]
    },
    {
      id: "spot-5",
      name: "The Helix Central Hub",
      type: "other",
      address: "10 Main Exchange Circle",
      pricePerHour: 0,
      distance: "1.5 miles",
      totalSpaces: 151,
      availableSpaces: 109,
      coordinates: { lat: 37.7915, lng: -122.3985 },
      amenities: ["Covered", "CCTV", "EV Charging", "Free Valet Service"]
    },
    {
      id: "spot-6",
      name: "Horizon Retail Galleria",
      type: "mall",
      address: "1200 Market Street",
      pricePerHour: 0,
      distance: "0.6 miles",
      totalSpaces: 400,
      availableSpaces: 215,
      coordinates: { lat: 37.7818, lng: -122.4111 },
      amenities: ["EV Charging", "Handicap Access", "Restrooms", "CCTV", "No Parking Fees"]
    }
  ];
  trafficAlerts = [
    {
      id: "alert-1",
      roadName: "Cyber Drive (Southbound)",
      status: "critical",
      description: "Multi-vehicle accident near exit 4A. Two right lanes closed. Expect severe gridlock.",
      speedMph: 8,
      optimalAlternative: "Broadway Boulevard",
      peakHours: "08:00 AM - 10:30 AM"
    },
    {
      id: "alert-2",
      roadName: "Market Street (Eastbound)",
      status: "heavy",
      description: "High pedestrian flock near Galleria. Construction reducing capacity.",
      speedMph: 14,
      optimalAlternative: "Mission Tech Highway",
      peakHours: "12:00 PM - 02:00 PM"
    },
    {
      id: "alert-3",
      roadName: "Silicon Tower Expressway",
      status: "moderate",
      description: "Commute build-up. Solid velocity but decelerating.",
      speedMph: 32,
      optimalAlternative: "None required",
      peakHours: "04:30 PM - 06:30 PM"
    },
    {
      id: "alert-4",
      roadName: "Exchange Bypass Road",
      status: "clear",
      description: "Flowing fully inside speed limit guidelines. Excellent choice today.",
      speedMph: 45,
      optimalAlternative: "Primary route recommended",
      peakHours: "No congestion predicted"
    }
  ];
  res.json({ message: "Server-side state has reset cleanly.", parkingSpots, trafficAlerts });
});

// Fetch spots
app.get("/api/parking-spots", (req, res) => {
  const search = req.query.q ? String(req.query.q).toLowerCase() : "";
  const typeFilter = req.query.type ? String(req.query.type) : "all";

  let filtered = [...parkingSpots];

  if (typeFilter && typeFilter !== "all") {
    filtered = filtered.filter(s => s.type === typeFilter);
  }

  if (search) {
    filtered = filtered.filter(s => 
      s.name.toLowerCase().includes(search) || 
      s.address.toLowerCase().includes(search) ||
      s.amenities.some(a => a.toLowerCase().includes(search))
    );
  }

  res.json(filtered);
});

// Update spot vacancy simulator (e.g. reserve or release)
app.post("/api/parking-spots/:id/reserve", (req, res) => {
  const { id } = req.params;
  const spotIndex = parkingSpots.findIndex(s => s.id === id);
  if (spotIndex === -1) {
    return res.status(404).json({ error: "Parking spot not found." });
  }

  if (parkingSpots[spotIndex].availableSpaces <= 0) {
    return res.status(400).json({ error: "No spaces left to reserve!" });
  }

  parkingSpots[spotIndex].availableSpaces -= 1;
  res.json({ success: true, spot: parkingSpots[spotIndex] });
});

// Fetch traffic conditions
app.get("/api/traffic-alerts", (req, res) => {
  res.json(trafficAlerts);
});

// Gemini Assistant Parking Optimizer Advisor
app.post("/api/parking-advisor", async (req, res) => {
  const { destination, duration, maxBudget } = req.body;

  if (!destination) {
    return res.status(400).json({ error: "Please provide a destination." });
  }

  const durationNum = duration ? Number(duration) : 2;

  console.log(`Analyzing advice for: ${destination}, stay: ${durationNum} hrs (100% free community park)`);

  if (ai) {
    try {
      const prompt = `You are "ParkEasy", an advanced, ultra-friendly Smart-City Traffic & Parking Advisor agent.
User is traveling to: "${destination}"
Intended parking duration: ${durationNum} hours
Current list of known parking facilities in our metropolis ecosystem (All are completely FREE and hold 0 USD rates):
${JSON.stringify(parkingSpots)}

Active traffic congestions on Metropolarity road corridors:
${JSON.stringify(trafficAlerts)}

Your tasks:
1. Review the destination keywords or constraints. Match them logically with the best of the Metropolarity spots.
2. Formulate a specific, descriptive recommendation in neat markdown text. Emphasize that scheduling and parking is 100% complimentary/free with zero fee requirements.
3. Suggest the optimal traffic bypass (e.g. avoiding Cyber Drive southbound if appropriate) to keep their commute easy and convenient.
4. Provide 2-3 advanced friendly tips tailored for this specific journey.

Return your response in a pure JSON object structured EXACTLY as follows:
{
  "adviceText": "The friendly markdown generated response addressing the points comprehensively, explicitly framing the spot as free.",
  "suggestedSpotId": "the ID of the single best facility matched (e.g., 'spot-1', 'spot-3'), or empty string if no good fit matches",
  "estimatedCost": 0
}`;

      const geminiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              adviceText: {
                type: Type.STRING,
                description: "Friendly markdown recommendations outlining free parking benefits, traffic congestion bypasses, and driving tips."
              },
              suggestedSpotId: {
                type: Type.STRING,
                description: "The id of the best facility identified or empty string."
              },
              estimatedCost: {
                type: Type.NUMBER,
                description: "Must be 0."
              }
            },
            required: ["adviceText", "suggestedSpotId", "estimatedCost"]
          }
        }
      });

      const responseText = geminiResponse.text;
      if (responseText) {
        const parsed = JSON.parse(responseText.trim());
        return res.json({ advice: parsed, source: "gemini" });
      }
    } catch (err) {
      console.error("Gemini assistant sparked an error. Using robust heuristic advisor fallback:", err);
    }
  }

  // Fallback engine if Gemini API isn't enabled or throws error
  const fallback = getFallbackAdvice(destination, durationNum);
  return res.json({
    advice: fallback,
    source: "fallback",
    notice: "Configure your Gemini API key in Settings > Secrets to unlock infinite customized smart city AI recommendations!"
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiEnabled: !!ai });
});

// Setup Vite Dev server middleware or static directory build serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated inside ParkEasy.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production files from dist directory inside ParkEasy.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ParkEasy micro-service successfully running on http://localhost:${PORT}`);
  });
}

startServer();
