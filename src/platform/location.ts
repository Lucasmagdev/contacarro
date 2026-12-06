import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";

export type Coordinates = { latitude: number; longitude: number };

export async function getCurrentCoordinates(): Promise<Coordinates> {
  if (Capacitor.isNativePlatform()) {
    const permissions = await Geolocation.requestPermissions({ permissions: ["coarseLocation"] });
    if (permissions.coarseLocation !== "granted" && permissions.location !== "granted") {
      throw new Error("Permita o acesso à localização para encontrar postos próximos.");
    }
  }

  const position = await Geolocation.getCurrentPosition({
    enableHighAccuracy: false,
    timeout: 15000,
    maximumAge: 300000,
  });
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}
