import { useState, useEffect, useRef, useCallback } from "react";

export interface GeoLocation {
  lat: number;
  lng: number;
  speedKmh: number;
  timestamp: string;
}

export function useSimulatedGeolocation(isActive: boolean) {
  const [position, setPosition] = useState<GeoLocation | null>(null);
  const [path, setPath] = useState<GeoLocation[]>([]);
  const [distanceKm, setDistanceKm] = useState(0);
  
  const lastUpdateRef = useRef<number | null>(null);
  const currentPosRef = useRef<{lat: number; lng: number}>({ lat: 51.505, lng: -0.09 }); // Starting in London
  const headingRef = useRef<number>(Math.random() * 360);

  // Earth radius in km
  const R = 6371;

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  useEffect(() => {
    if (!isActive) {
      lastUpdateRef.current = null;
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      
      if (!lastUpdateRef.current) {
        lastUpdateRef.current = now;
        const initialPos = {
          lat: currentPosRef.current.lat,
          lng: currentPosRef.current.lng,
          speedKmh: 0,
          timestamp: new Date().toISOString()
        };
        setPosition(initialPos);
        setPath(prev => [...prev, initialPos]);
        return;
      }

      const elapsedSec = (now - lastUpdateRef.current) / 1000;
      lastUpdateRef.current = now;

      // Simulate speed between 15 and 35 km/h, with some variation
      const simulatedSpeed = 15 + Math.random() * 20; 
      
      // Gradually change heading
      headingRef.current += (Math.random() - 0.5) * 20;
      
      // Calculate distance traveled in this interval (km)
      const distTraveledKm = (simulatedSpeed * elapsedSec) / 3600;
      
      // Calculate new position
      const hdg = (headingRef.current * Math.PI) / 180;
      const lat1 = (currentPosRef.current.lat * Math.PI) / 180;
      const lon1 = (currentPosRef.current.lng * Math.PI) / 180;

      const lat2 = Math.asin(
        Math.sin(lat1) * Math.cos(distTraveledKm / R) +
        Math.cos(lat1) * Math.sin(distTraveledKm / R) * Math.cos(hdg)
      );
      
      const lon2 = lon1 + Math.atan2(
        Math.sin(hdg) * Math.sin(distTraveledKm / R) * Math.cos(lat1),
        Math.cos(distTraveledKm / R) - Math.sin(lat1) * Math.sin(lat2)
      );

      const newLat = (lat2 * 180) / Math.PI;
      const newLng = (lon2 * 180) / Math.PI;

      currentPosRef.current = { lat: newLat, lng: newLng };
      
      const newPoint: GeoLocation = {
        lat: newLat,
        lng: newLng,
        speedKmh: simulatedSpeed,
        timestamp: new Date().toISOString()
      };

      setPosition(newPoint);
      setPath(prev => {
        // Only keep last 1000 points to prevent memory issues
        const newPath = [...prev, newPoint];
        if (newPath.length > 1000) return newPath.slice(newPath.length - 1000);
        return newPath;
      });
      setDistanceKm(prev => prev + distTraveledKm);

    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  const reset = useCallback(() => {
    setPath([]);
    setDistanceKm(0);
    setPosition(null);
    lastUpdateRef.current = null;
    currentPosRef.current = { lat: 51.505, lng: -0.09 };
  }, []);

  return { position, path, distanceKm, reset };
}
