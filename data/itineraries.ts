import { Itinerary, ItineraryItem, DailyItinerary, Attraction, RouteOptimizationSuggestion } from '@/types';
import { getAttractionById, getAttractions } from './attractions';
import { v4 as uuidv4 } from 'uuid';

const ITINERARIES_STORAGE_KEY = '__travel_planner_itineraries__';

function getStoredItineraries(): Itinerary[] {
  if (typeof globalThis !== 'undefined') {
    const globalAny = globalThis as any;
    if (!globalAny[ITINERARIES_STORAGE_KEY]) {
      globalAny[ITINERARIES_STORAGE_KEY] = [];
    }
    return globalAny[ITINERARIES_STORAGE_KEY];
  }
  return [];
}

function saveItineraries(itineraries: Itinerary[]): void {
  if (typeof globalThis !== 'undefined') {
    const globalAny = globalThis as any;
    globalAny[ITINERARIES_STORAGE_KEY] = itineraries;
  }
}

export function getItineraries(): Itinerary[] {
  return [...getStoredItineraries()];
}

export function getItineraryById(id: string): Itinerary | undefined {
  const itineraries = getStoredItineraries();
  return itineraries.find(i => i.id === id);
}

export function createItinerary(itinerary: Omit<Itinerary, 'id' | 'createdAt' | 'updatedAt'>): Itinerary {
  const itineraries = getStoredItineraries();
  const newItinerary: Itinerary = {
    ...itinerary,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  itineraries.push(newItinerary);
  saveItineraries(itineraries);
  return newItinerary;
}

export function updateItinerary(id: string, updates: Partial<Itinerary>): Itinerary | null {
  const itineraries = getStoredItineraries();
  const index = itineraries.findIndex(i => i.id === id);
  if (index === -1) return null;
  
  itineraries[index] = {
    ...itineraries[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveItineraries(itineraries);
  return itineraries[index];
}

export function deleteItinerary(id: string): boolean {
  const itineraries = getStoredItineraries();
  const index = itineraries.findIndex(i => i.id === id);
  if (index === -1) return false;
  
  itineraries.splice(index, 1);
  saveItineraries(itineraries);
  return true;
}

export function addAttractionToItinerary(
  itineraryId: string,
  attractionId: string,
  dateIndex: number
): Itinerary | null {
  const itineraries = getStoredItineraries();
  const itineraryIndex = itineraries.findIndex(i => i.id === itineraryId);
  if (itineraryIndex === -1) return null;
  
  const itinerary = itineraries[itineraryIndex];
  const attraction = getAttractionById(attractionId);
  if (!attraction) return null;
  
  if (dateIndex < 0 || dateIndex >= itinerary.days.length) {
    return null;
  }
  
  const newItem: ItineraryItem = {
    id: uuidv4(),
    attractionId: attractionId,
    attraction: attraction,
  };
  
  itineraries[itineraryIndex] = {
    ...itinerary,
    days: itinerary.days.map((day, idx) => {
      if (idx === dateIndex) {
        return {
          ...day,
          items: [...day.items, newItem]
        };
      }
      return day;
    }),
    updatedAt: new Date().toISOString(),
  };
  
  saveItineraries(itineraries);
  return itineraries[itineraryIndex];
}

export function removeAttractionFromItinerary(
  itineraryId: string,
  dateIndex: number,
  itemId: string
): Itinerary | null {
  const itineraries = getStoredItineraries();
  const itineraryIndex = itineraries.findIndex(i => i.id === itineraryId);
  if (itineraryIndex === -1) return null;
  
  const itinerary = itineraries[itineraryIndex];
  
  if (dateIndex < 0 || dateIndex >= itinerary.days.length) {
    return null;
  }
  
  const day = itinerary.days[dateIndex];
  const itemIndex = day.items.findIndex(item => item.id === itemId);
  
  if (itemIndex === -1) return null;
  
  itineraries[itineraryIndex] = {
    ...itinerary,
    days: itinerary.days.map((day, idx) => {
      if (idx === dateIndex) {
        return {
          ...day,
          items: day.items.filter(item => item.id !== itemId)
        };
      }
      return day;
    }),
    updatedAt: new Date().toISOString(),
  };
  
  saveItineraries(itineraries);
  return itineraries[itineraryIndex];
}

export function updateItineraryItemNotes(
  itineraryId: string,
  dateIndex: number,
  itemId: string,
  notes: string
): Itinerary | null {
  const itineraries = getStoredItineraries();
  const itineraryIndex = itineraries.findIndex(i => i.id === itineraryId);
  if (itineraryIndex === -1) return null;
  
  const itinerary = itineraries[itineraryIndex];
  
  if (dateIndex < 0 || dateIndex >= itinerary.days.length) {
    return null;
  }
  
  const day = itinerary.days[dateIndex];
  const itemIndex = day.items.findIndex(item => item.id === itemId);
  
  if (itemIndex === -1) return null;
  
  itineraries[itineraryIndex] = {
    ...itinerary,
    days: itinerary.days.map((day, idx) => {
      if (idx === dateIndex) {
        return {
          ...day,
          items: day.items.map((item, itemIdx) => {
            if (itemIdx === itemIndex) {
              return { ...item, notes };
            }
            return item;
          })
        };
      }
      return day;
    }),
    updatedAt: new Date().toISOString(),
  };
  
  saveItineraries(itineraries);
  return itineraries[itineraryIndex];
}

export function updateDayNotes(
  itineraryId: string,
  dateIndex: number,
  accommodation?: string,
  transportation?: string
): Itinerary | null {
  const itineraries = getStoredItineraries();
  const itineraryIndex = itineraries.findIndex(i => i.id === itineraryId);
  if (itineraryIndex === -1) return null;
  
  const itinerary = itineraries[itineraryIndex];
  
  if (dateIndex < 0 || dateIndex >= itinerary.days.length) {
    return null;
  }
  
  itineraries[itineraryIndex] = {
    ...itinerary,
    days: itinerary.days.map((day, idx) => {
      if (idx === dateIndex) {
        const updatedDay = { ...day };
        if (accommodation !== undefined) updatedDay.accommodation = accommodation;
        if (transportation !== undefined) updatedDay.transportation = transportation;
        return updatedDay;
      }
      return day;
    }),
    updatedAt: new Date().toISOString(),
  };
  
  saveItineraries(itineraries);
  return itineraries[itineraryIndex];
}

export function reorderAttractions(
  itineraryId: string,
  dateIndex: number,
  sourceIndex: number,
  destinationIndex: number
): Itinerary | null {
  const itineraries = getStoredItineraries();
  const itineraryIndex = itineraries.findIndex(i => i.id === itineraryId);
  if (itineraryIndex === -1) return null;
  
  const itinerary = itineraries[itineraryIndex];
  
  if (dateIndex < 0 || dateIndex >= itinerary.days.length) {
    return null;
  }
  
  const day = itinerary.days[dateIndex];
  if (sourceIndex < 0 || sourceIndex >= day.items.length ||
      destinationIndex < 0 || destinationIndex >= day.items.length) {
    return null;
  }
  
  const newItems = [...day.items];
  const [movedItem] = newItems.splice(sourceIndex, 1);
  newItems.splice(destinationIndex, 0, movedItem);
  
  itineraries[itineraryIndex] = {
    ...itinerary,
    days: itinerary.days.map((d, idx) => {
      if (idx === dateIndex) {
        return { ...d, items: newItems };
      }
      return d;
    }),
    updatedAt: new Date().toISOString(),
  };
  
  saveItineraries(itineraries);
  return itineraries[itineraryIndex];
}

export function moveAttractionBetweenDays(
  itineraryId: string,
  sourceDateIndex: number,
  destinationDateIndex: number,
  sourceIndex: number,
  destinationIndex: number
): Itinerary | null {
  const itineraries = getStoredItineraries();
  const itineraryIndex = itineraries.findIndex(i => i.id === itineraryId);
  if (itineraryIndex === -1) return null;
  
  const itinerary = itineraries[itineraryIndex];
  
  if (sourceDateIndex < 0 || sourceDateIndex >= itinerary.days.length ||
      destinationDateIndex < 0 || destinationDateIndex >= itinerary.days.length) {
    return null;
  }
  
  const sourceDay = itinerary.days[sourceDateIndex];
  const destDay = itinerary.days[destinationDateIndex];
  
  if (sourceIndex < 0 || sourceIndex >= sourceDay.items.length) {
    return null;
  }
  
  const [movedItem] = sourceDay.items.splice(sourceIndex, 1);
  const targetIndex = Math.min(destinationIndex, destDay.items.length);
  destDay.items.splice(targetIndex, 0, movedItem);
  
  itineraries[itineraryIndex] = {
    ...itinerary,
    updatedAt: new Date().toISOString(),
  };
  
  saveItineraries(itineraries);
  return itineraries[itineraryIndex];
}

function calculateDistance(attraction1: Attraction, attraction2: Attraction): number {
  const R = 6371;
  const dLat = (attraction2.latitude - attraction1.latitude) * Math.PI / 180;
  const dLon = (attraction2.longitude - attraction1.longitude) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(attraction1.latitude * Math.PI / 180) * Math.cos(attraction2.latitude * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function optimizeRoute(
  itineraryId: string,
  dateIndex: number
): RouteOptimizationSuggestion | null {
  const itineraries = getStoredItineraries();
  const itinerary = itineraries.find(i => i.id === itineraryId);
  if (!itinerary) return null;
  
  if (dateIndex < 0 || dateIndex >= itinerary.days.length) {
    return null;
  }
  
  const day = itinerary.days[dateIndex];
  if (day.items.length < 2) {
    return null;
  }
  
  const currentOrder = day.items.map(item => item.attractionId);
  const currentDistance = calculateTotalDistance(day.items);
  
  const optimizedOrder = nearestNeighborOptimization(day.items);
  const optimizedDistance = calculateTotalDistanceFromOrder(day.items, optimizedOrder);
  
  if (optimizedDistance >= currentDistance) {
    return null;
  }
  
  const timeSaved = Math.round((currentDistance - optimizedDistance) * 10);
  
  return {
    dayIndex,
    currentOrder,
    suggestedOrder: optimizedOrder,
    reason: '根据地理位置优化路线，减少交通时间',
    estimatedTimeSaved: timeSaved
  };
}

function calculateTotalDistance(items: ItineraryItem[]): number {
  if (items.length < 2) return 0;
  
  let total = 0;
  for (let i = 0; i < items.length - 1; i++) {
    total += calculateDistance(items[i].attraction, items[i + 1].attraction);
  }
  return total;
}

function calculateTotalDistanceFromOrder(items: ItineraryItem[], order: string[]): number {
  if (items.length < 2) return 0;
  
  const orderedItems = order.map(id => items.find(item => item.attractionId === id)!);
  return calculateTotalDistance(orderedItems);
}

function nearestNeighborOptimization(items: ItineraryItem[]): string[] {
  if (items.length === 0) return [];
  
  const unvisited = new Set(items.map(item => item.attractionId));
  const order: string[] = [];
  
  let current = items[0].attractionId;
  order.push(current);
  unvisited.delete(current);
  
  while (unvisited.size > 0) {
    const currentAttraction = items.find(item => item.attractionId === current)!.attraction;
    let nearestDistance = Infinity;
    let nearestId = '';
    
    for (const id of unvisited) {
      const attraction = items.find(item => item.attractionId === id)!.attraction;
      const distance = calculateDistance(currentAttraction, attraction);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestId = id;
      }
    }
    
    current = nearestId;
    order.push(current);
    unvisited.delete(current);
  }
  
  return order;
}

export function generateDates(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const current = new Date(startDate);
  const end = new Date(endDate);
  
  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
}

export function createDailyItineraries(startDate: string, endDate: string): DailyItinerary[] {
  const dates = generateDates(startDate, endDate);
  return dates.map(date => ({
    date,
    items: [],
  }));
}
