export interface Attraction {
  id: string;
  name: string;
  description: string;
  address: string;
  openingHours: string;
  category: string;
  rating: number;
  imageUrl: string;
  latitude: number;
  longitude: number;
  estimatedVisitTime: number;
}

export interface ItineraryItem {
  id: string;
  attractionId: string;
  attraction: Attraction;
  time?: string;
  notes?: string;
}

export interface DailyItinerary {
  date: string;
  items: ItineraryItem[];
  accommodation?: string;
  transportation?: string;
}

export interface Itinerary {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  days: DailyItinerary[];
  createdAt: string;
  updatedAt: string;
}

export interface RouteOptimizationSuggestion {
  dayIndex: number;
  currentOrder: string[];
  suggestedOrder: string[];
  reason: string;
  estimatedTimeSaved: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
