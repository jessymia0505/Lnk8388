import { ParkingSpot, TrafficAlert, CityTip, Notification } from "./types";

export const INITIAL_PARKING_SPOTS: ParkingSpot[] = [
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

export const INITIAL_TRAFFIC_ALERTS: TrafficAlert[] = [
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

export const INITIAL_CITY_TIPS: CityTip[] = [
  {
    id: "tip-1",
    title: "Eco-Friendly Routing Strategy",
    category: "fuel",
    tip: "Avoid seeking spots in downtown centers during 8:30am-9:30am. Parking outside this slot cuts idling emissions up to 18% based on city tracking datasets.",
    author: "Transit Bureau"
  },
  {
    id: "tip-2",
    title: "EV Compliant Supercharging",
    category: "driving",
    tip: "Underground parking units with EV labels like Neon Plaza offer complimentary fast-charging ports for all electric models.",
    author: "Grid Commission"
  },
  {
    id: "tip-3",
    title: "Anticipate Special Events",
    category: "safety",
    tip: "When Arena hosting is active, nearby street parking faces strict towing rules. Choose commercial parking structures over side streets for easy entry.",
    author: "Safe Streets Advisory"
  },
  {
    id: "tip-4",
    title: "Complimentary Tune-Ups",
    category: "fuel",
    tip: "Low tire pressure can decrease eco-efficiency. Check pressures and get a complimentary tune-up at helix service points absolutely free.",
    author: "Green Vehicle Council"
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "n-welcome",
    title: "Welcome to ParkEasy!",
    message: "Locate live empty spaces, arrange friendly free reservations, check live road conditions, and tap anywhere to trigger session tracking.",
    date: new Date().toISOString(),
    type: "success",
    read: false
  },
  {
    id: "n-congestion",
    title: "Severe Congestion Warning",
    message: "Cyber Drive southbound is gridlocked. We suggest using Broadway Boulevard bypass for Helix destinations.",
    date: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    type: "traffic",
    read: false
  }
];
