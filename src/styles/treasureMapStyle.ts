import type { StyleSpecification } from 'maplibre-gl';

/**
 * Custom Style B: Hand-Drawn Illustrated Nautical Treasure Map Style
 * Built on OpenFreeMap vector tiles (no API key required)
 * Warm aged parchment land, layered watercolor lagoon coastline ripples,
 * sage national park washes, inked coastlines, and subtle sepia cartography.
 */
export function createTreasureMapStyle(): StyleSpecification {
  // Generate subtle nautical graticule grid over SE Tasmania
  const graticuleFeatures: GeoJSON.Feature[] = [];
  for (let lon = 146.6; lon <= 148.4; lon += 0.2) {
    graticuleFeatures.push({
      type: 'Feature',
      properties: { label: `${lon.toFixed(1)}°E` },
      geometry: {
        type: 'LineString',
        coordinates: [
          [lon, -42.4],
          [lon, -43.7],
        ],
      },
    });
  }
  for (let lat = -43.6; lat <= -42.4; lat += 0.2) {
    graticuleFeatures.push({
      type: 'Feature',
      properties: { label: `${Math.abs(lat).toFixed(1)}°S` },
      geometry: {
        type: 'LineString',
        coordinates: [
          [146.5, lat],
          [148.5, lat],
        ],
      },
    });
  }

  return {
    version: 8,
    name: 'Tasmania Hand-Drawn Treasure Atlas',
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
      graticule: {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: graticuleFeatures,
        },
      },
    },
    layers: [
      {
        id: 'parchment-land-bg',
        type: 'background',
        paint: {
          'background-color': '#efe3c6',
        },
      },
      {
        id: 'landcover-wood',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['==', 'class', 'wood'],
        paint: {
          'fill-color': '#d7ddba',
          'fill-opacity': 0.55,
        },
      },
      {
        id: 'national-parks',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'park',
        paint: {
          'fill-color': '#d2dbb4',
          'fill-opacity': 0.42,
        },
      },
      {
        id: 'sand-beaches',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['in', 'class', 'sand', 'wetland'],
        paint: {
          'fill-color': '#f5dfaa',
          'fill-opacity': 0.7,
        },
      },
      // Ocean & river base fill
      {
        id: 'water-fill',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': '#98c7cb',
        },
      },
      // Shallow lagoon watercolor glow along shorelines
      {
        id: 'coast-shallow-glow',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': '#cde6e2',
          'line-width': ['interpolate', ['linear'], ['zoom'], 7, 6, 12, 16, 15, 24],
          'line-blur': ['interpolate', ['linear'], ['zoom'], 7, 3, 12, 8, 15, 12],
          'line-opacity': 0.8,
        },
      },
      // Vintage nautical parallel ripple line
      {
        id: 'coast-nautical-ripple',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': '#5d939b',
          'line-width': 1,
          'line-offset': 3.5,
          'line-dasharray': [5, 3],
          'line-opacity': 0.55,
        },
      },
      // Hand-inked sepia coastline border
      {
        id: 'coast-ink-stroke',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': '#5a442e',
          'line-width': ['interpolate', ['linear'], ['zoom'], 7, 1.1, 12, 1.8, 15, 2.3],
          'line-opacity': 0.82,
        },
      },
      // Subtle nautical latitude/longitude grid
      {
        id: 'nautical-graticule',
        type: 'line',
        source: 'graticule',
        paint: {
          'line-color': '#6e5236',
          'line-width': 0.8,
          'line-dasharray': [4, 4],
          'line-opacity': 0.18,
        },
      },
      // Historic buildings when zoomed into Hobart / Salamanca / Richmond
      {
        id: 'historic-buildings',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13.5,
        paint: {
          'fill-color': '#e2d0b0',
          'fill-outline-color': '#b89f78',
          'fill-opacity': 0.68,
        },
      },
      // Subtle muted background roads (keeps clutter low so treasure routes pop!)
      {
        id: 'roads-major-casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', 'class', 'motorway', 'trunk', 'primary', 'secondary'],
        paint: {
          'line-color': '#dfd0b2',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.2, 13, 4, 16, 7],
          'line-opacity': 0.65,
        },
      },
      {
        id: 'roads-major-line',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['in', 'class', 'motorway', 'trunk', 'primary', 'secondary', 'tertiary'],
        paint: {
          'line-color': '#c4ae88',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.7, 13, 2, 16, 3.8],
          'line-opacity': 0.65,
        },
      },
      {
        id: 'roads-minor-street',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 13,
        filter: ['in', 'class', 'minor', 'service', 'track', 'path'],
        paint: {
          'line-color': '#cbb795',
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.8, 16, 2.2],
          'line-dasharray': [3, 2],
          'line-opacity': 0.5,
        },
      },
      // Water labels (Derwent River, Tasman Sea, Storm Bay)
      {
        id: 'water-name-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'water_name',
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Italic'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 12, 14],
          'text-letter-spacing': 0.18,
        },
        paint: {
          'text-color': '#356973',
          'text-halo-color': 'rgba(206, 232, 232, 0.75)',
          'text-halo-width': 1.4,
        },
      },
      // Town & island place labels in classic cartographic ink
      {
        id: 'place-labels',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        filter: ['in', 'class', 'city', 'town', 'village', 'island', 'suburb'],
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Bold'],
          'text-size': [
            'match',
            ['get', 'class'],
            'city',
            15,
            'island',
            13,
            'town',
            12,
            10.5,
          ],
          'text-letter-spacing': 0.08,
        },
        paint: {
          'text-color': '#563f2a',
          'text-halo-color': '#f6eedb',
          'text-halo-width': 1.8,
          'text-opacity': 0.82,
        },
      },
    ],
  };
}
