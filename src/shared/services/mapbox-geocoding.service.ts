import { env } from "@/core/config/env";
import { logger } from "@/core/config/logger";

export interface AddressSuggestion {
  id: string;
  placeName: string;
  latitude: number;
  longitude: number;
}

const GEOCODING_URL = "https://api.mapbox.com/geocoding/v5/mapbox.places";

let warnedMissingToken = false;

export async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  if (!env.MAPBOX_TOKEN) {
    if (!warnedMissingToken) {
      logger.warn("MAPBOX", "EXPO_PUBLIC_MAPBOX_TOKEN not set — address autocomplete disabled");
      warnedMissingToken = true;
    }
    return [];
  }

  const url = `${GEOCODING_URL}/${encodeURIComponent(trimmed)}.json?autocomplete=true&limit=5&types=address,place,poi&access_token=${env.MAPBOX_TOKEN}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const features = Array.isArray(data?.features) ? data.features : [];
    return features.map((f: any) => ({
      id: f.id,
      placeName: f.place_name,
      longitude: f.center?.[0],
      latitude: f.center?.[1],
    }));
  } catch (err) {
    logger.warn("MAPBOX", "address search failed", err);
    return [];
  }
}
