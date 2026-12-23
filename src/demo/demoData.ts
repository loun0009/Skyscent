import type { HistoryEntry, Perfume, Review, User, WeatherData } from "../types";
import { demoPerfumes } from "./demoPerfumes";

export const DEMO_USER_ID = "skyscent-demo-local";
const newDate = (daysAgo: number, hour = 9): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 15, 0, 0);
  return date.toISOString();
};
const initialUser: User = {
  id: DEMO_USER_ID, email: "demo@skyscent.invalid", created_at: newDate(62),
  first_name: "Alex", last_name: "Démo", age: 25, gender: "autre",
  preferred_intensity: "modérée", preferred_season: "winter", onboarding_completed: true,
};

const catalog = demoPerfumes;
const byId = (id: number) => catalog.find(p => p.id === id);
const initialPorts = [
  [0, 0, 8, "Clouds"], [1, 2, 6, "Rain"], [1, 4, 6, "Rain"],
  [2, 1, 4, "Snow"], [3, 0, 11, "Clear"], [5, 2, 9, "Clouds"],
  [8, 3, 15, "Clear"], [12, 4, 14, "Clouds"], [14, 0, 13, "Rain"],
  [20, 6, 18, "Clear"], [30, 2, 8, "Clouds"], [35, 7, 0, "Snow"],
] as const;

export interface DemoNotification {
  enabled: boolean; hour: number; minute: number;
}

// Mutable fixtures live only in JS memory, reset on full reload. Returned arrays
// are copies so UI updates cannot mutate a previous snapshot.
let user: User = { ...initialUser };
let favorites = new Set([9001, 9003, 9004, 9005, 9007, 9010]);
let collection = new Set([9001, 9002, 9003, 9005, 9008, 9011, 9017]);
let history: HistoryEntry[] = initialPorts.map(([days, index, temp, condition], i) => ({
  id: i + 1, user_id: DEMO_USER_ID, perfume_id: catalog[index].id,
  worn_at: newDate(days, 9 + (i % 3)), temperature: temp, weather_condition: condition,
  city: "Paris (démo)", perfume: catalog[index],
})).sort((a,b) => b.worn_at.localeCompare(a.worn_at));
let nextHistoryId = history.length + 1;
let reviews: Review[] = [
  { id: 1, user_id: "demo-review-1", perfume_id: 9001, rating: 5, comment: "Frais et lumineux, agréable au quotidien.", created_at: newDate(3), updated_at: newDate(3), profile: { first_name: "Camille", last_name: "Démo" } },
  { id: 2, user_id: "demo-review-2", perfume_id: 9001, rating: 4, comment: "Très agréable par temps doux.", created_at: newDate(5), updated_at: newDate(5), profile: { first_name: "Sam", last_name: "Démo" } },
];
let nextReviewId = reviews.length + 1;
const requests = new Set<string>();
let notification: DemoNotification = { enabled: true, hour: 8, minute: 30 };
let notificationScheduled = true;

export const demoData = {
  getUser: () => ({ ...user }),
  updateUser(updates: Partial<User>) {
    user = { ...user, ...Object.fromEntries(Object.entries(updates).filter(([, value]) => value !== undefined)) };
    return { ...user };
  },
  listPerfumes: () => [...catalog].sort((a,b) => a.name.localeCompare(b.name, "fr")),
  getPerfume: (id: number) => byId(id) ?? null,
  favoriteIds: () => [...favorites],
  addFavorite(id: number) { if (byId(id)) favorites.add(id); },
  removeFavorite(id: number) { favorites.delete(id); },
  toggleFavorite(id: number) {
    if (favorites.delete(id)) return false;
    if (!byId(id)) return false;
    favorites.add(id); return true;
  },
  collection: (): Perfume[] => [...collection].flatMap(id => { const p = byId(id); return p ? [p] : []; }),
  addCollection(id: number) { if (!byId(id)) return false; collection.add(id); return true; },
  removeCollection(id: number) { return collection.delete(id); },
  addManyCollection(ids: number[]) { ids.forEach(id => { if (byId(id)) collection.add(id); }); return true; },
  history: () => [...history],
  isWornToday(id: number) {
    return history.some(e => e.perfume_id === id && new Date(e.worn_at).toDateString() === new Date().toDateString());
  },
  addHistory(id: number, temperature: number | null, condition: string | null, city: string | null) {
    const perfume = byId(id);
    if (!perfume || this.isWornToday(id)) return false;
    history = [{ id: nextHistoryId++, user_id: DEMO_USER_ID, perfume_id: id, worn_at: new Date().toISOString(), temperature, weather_condition: condition, city, perfume }, ...history];
    return true;
  },
  removeHistory(id: number) { history = history.filter(e => e.id !== id); return true; },
  clearHistory() { history = []; return true; },
  reviews: (id: number) => reviews.filter(r => r.perfume_id === id),
  userReview: (id: number) => reviews.find(r => r.perfume_id === id && r.user_id === DEMO_USER_ID) ?? null,
  upsertReview(id: number, rating: number, comment: string | null) {
    if (!byId(id) || rating < 1 || rating > 5) return false;
    const existing = this.userReview(id);
    const now = new Date().toISOString();
    const row: Review = { id: existing?.id ?? nextReviewId++, user_id: DEMO_USER_ID, perfume_id: id, rating, comment,
      created_at: existing?.created_at ?? now, updated_at: now, profile: { first_name: user.first_name, last_name: user.last_name } };
    reviews = [row, ...reviews.filter(r => r.id !== row.id)];
    return true;
  },
  deleteReview(id: number) { reviews = reviews.filter(r => r.perfume_id !== id || r.user_id !== DEMO_USER_ID); return true; },
  rating(id: number) {
    const rows = this.reviews(id);
    return { count: rows.length, average: rows.length ? Math.round(rows.reduce((sum,r) => sum + r.rating, 0) / rows.length * 10) / 10 : 0 };
  },
  request(name: string, brand: string) {
    const key = `${brand.toLowerCase()}|${name.toLowerCase()}`;
    if (requests.has(key)) return "duplicate" as const;
    requests.add(key); return "created" as const;
  },
  notification: () => ({ ...notification }),
  saveNotification(settings: DemoNotification) { notification = { ...settings }; },
  hasNotification: () => notificationScheduled,
  scheduleNotification() { notificationScheduled = true; return "demo-notification"; },
  cancelNotification() { notificationScheduled = false; },
};

export const demoCities = [
  { name: "Paris", region: "Île-de-France", country: "FR", latitude: 48.8566, longitude: 2.3522, temperature: 8, condition: "Clouds", description: "Nuageux (démo)", humidity: 72 },
  { name: "Marseille", region: "Provence-Alpes-Côte d'Azur", country: "FR", latitude: 43.2965, longitude: 5.3698, temperature: 18, condition: "Clear", description: "Ensoleillé (démo)", humidity: 50 },
  { name: "Londres", region: "Angleterre", country: "GB", latitude: 51.5072, longitude: -0.1276, temperature: 10, condition: "Rain", description: "Pluie (démo)", humidity: 80 },
  { name: "Dubaï", country: "AE", latitude: 25.2048, longitude: 55.2708, temperature: 31, condition: "Clear", description: "Chaleur (démo)", humidity: 70 },
];
export function demoWeather(latitude = demoCities[0].latitude, longitude = demoCities[0].longitude): WeatherData {
  const city = demoCities.find(c => c.latitude === latitude && c.longitude === longitude) ?? demoCities[0];
  return { temperature: city.temperature, feelsLike: city.temperature, condition: city.condition,
    description: city.description, humidity: city.humidity, city: `${city.name} (démo)`, icon: "" };
}
