/** Mapbox style shared by every map in the product. */
export const MAP_STYLE = "mapbox://styles/mapbox/outdoors-v12"

/** Keeps the camera and the expanding map frame on the same clock. */
export const MAP_EXPANSION_DURATION = 240

/** Public Mapbox token. Set NEXT_PUBLIC_MAPBOX_TOKEN in .env.local (see .env.example). */
export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ""
