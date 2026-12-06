import type { Coordinates } from "@/platform/location";

export type FuelStation = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
};

type OverpassElement = {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

function distanceInKm(from: Coordinates, to: Coordinates) {
  const radius = 6371;
  const radians = (value: number) => (value * Math.PI) / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function stationFromElement(element: OverpassElement, origin: Coordinates): FuelStation | null {
  const latitude = element.lat ?? element.center?.lat;
  const longitude = element.lon ?? element.center?.lon;
  if (latitude === undefined || longitude === undefined) return null;
  const tags = element.tags ?? {};
  const street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(", ");
  const area = tags["addr:suburb"] ?? tags["addr:city"] ?? "";
  return {
    id: `${element.type}-${element.id}`,
    name: tags["name"] ?? tags["brand"] ?? "Posto de combustível",
    address: [street, area].filter(Boolean).join(" · "),
    latitude,
    longitude,
    distanceKm: distanceInKm(origin, { latitude, longitude }),
  };
}

export async function findNearbyFuelStations(origin: Coordinates): Promise<FuelStation[]> {
  const query = `[out:json][timeout:20];nwr["amenity"="fuel"](around:7000,${origin.latitude},${origin.longitude});out center tags;`;
  const endpoints = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  let lastError: unknown;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: new URLSearchParams({ data: query }),
      });
      if (!response.ok) throw new Error(`Serviço de mapas indisponível (${response.status}).`);
      const payload = (await response.json()) as { elements?: OverpassElement[] };
      return (payload.elements ?? [])
        .map((element) => stationFromElement(element, origin))
        .filter((station): station is FuelStation => station !== null)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 20);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Não foi possível consultar os postos próximos.");
}
