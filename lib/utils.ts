import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * @function cn
 * @param inputs
 * @returns
 *
 * Helper utility to merge tailwind classes based on conditions and inputs
 */
export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

/**
 * @function getBoundingBox
 * @param lat
 * @param lng
 * @param radiusMiles
 * @returns
 *
 * This is a utility function to get the coordinates' bounding box for an area before being refined using the Haversine formula.
 */
export function getBoundingBox(lat: number, lng: number, radiusMiles: number) {
	const latDelta = radiusMiles / 69.0; // 1 degree lat ≈ 69 miles
	const lngDelta = radiusMiles / (69.0 * Math.cos((lat * Math.PI) / 180));
	return {
		minLat: lat - latDelta,
		maxLat: lat + latDelta,
		minLng: lng - lngDelta,
		maxLng: lng + lngDelta,
	};
}

/**
 * @function cn
 * @param lat1
 * @param lon1
 * @param lat2
 * @param lon2
 * @returns
 *
 * Calculates the Haversine distance between two points on a sphere given their latitudes and longitudes
 */
export function haversineDistance(
	lat1: number,
	lon1: number,
	lat2: number,
	lon2: number,
) {
	// Haversine formula:
	// d = 2 × R × arcsin(√[sin²((φ₂ - φ₁)/2) + cos(φ₁) × cos(φ₂) × sin²((λ₂ - λ₁)/2)])

	const lat1Rad = (lat1 * Math.PI) / 180;
	const lon1Rad = (lon1 * Math.PI) / 180;
	const lat2Rad = (lat2 * Math.PI) / 180;
	const lon2Rad = (lon2 * Math.PI) / 180;

	return (
		2 *
		3958.8 *
		Math.asin(
			Math.sqrt(
				Math.sin((lat2Rad - lat1Rad) / 2) ** 2 +
					Math.cos(lat1Rad) *
						Math.cos(lat2Rad) *
						Math.sin((lon2Rad - lon1Rad) / 2) ** 2,
			),
		)
	);
}
