export interface ParkingSpot {
  id: string;
  name: string;
  type: "mall" | "office" | "event" | "street" | "other";
  address: string;
  pricePerHour: number;
  distance: string; // e.g., "0.4 miles"
  totalSpaces: number;
  availableSpaces: number;
  coordinates: { lat: number; lng: number };
  amenities: string[]; // e.g., ["EV Charging", "Covered", "CCTV", "Handicap Access"]
}

export interface Reservation {
  id: string;
  spotId: string;
  spotName: string;
  durationHours: number;
  startTime: string; // e.g., "14:00" or ISO String
  cost: number;
  licensePlate: string;
  dateTimeReserved: string; // ISO timestamp
}

export interface TrafficAlert {
  id: string;
  roadName: string;
  status: "critical" | "heavy" | "moderate" | "clear";
  description: string;
  speedMph: number;
  optimalAlternative: string;
  peakHours: string;
}

export interface CityTip {
  id: string;
  title: string;
  category: "driving" | "safety" | "fuel";
  tip: string;
  author: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: "info" | "warning" | "success" | "traffic";
  read: boolean;
}
