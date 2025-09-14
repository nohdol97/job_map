import axios from 'axios';
import { env } from '../config/environment';

interface GeocodingResult {
  address: string;
  latitude: number;
  longitude: number;
  confidence: number;
}

export async function geocodeAddress(address: string): Promise<GeocodingResult | null> {
  try {
    const response = await axios.get(env.GEOCODING_API_URL, {
      headers: {
        Authorization: `KakaoAK ${env.KAKAO_MAP_API_KEY}`,
      },
      params: {
        query: address,
      },
    });

    if (response.data.documents && response.data.documents.length > 0) {
      const doc = response.data.documents[0];
      return {
        address: doc.address_name || address,
        latitude: parseFloat(doc.y),
        longitude: parseFloat(doc.x),
        confidence: 1.0,
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

export async function batchGeocode(addresses: string[]): Promise<GeocodingResult[]> {
  const results: GeocodingResult[] = [];

  for (const address of addresses) {
    const result = await geocodeAddress(address);
    if (result) {
      results.push(result);
    } else {
      results.push({
        address,
        latitude: 0,
        longitude: 0,
        confidence: 0,
      });
    }

    // Add delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return results;
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}