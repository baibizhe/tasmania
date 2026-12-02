import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { createRoot, type Root } from 'react-dom/client';
import { createTreasureMapStyle } from '../styles/treasureMapStyle';
import {
  CHECKPOINTS,
  DAY_CHAPTERS,
  MEDIA_BY_ID,
  ROUTE_SEGMENTS,
  type Checkpoint,
  type RouteSegment,
} from '../data/tripData';
import { TRIP_CONFIG } from '../config';
import { HandDrawnLandmarkIcon, VehicleTokenSVG } from './HandDrawnIcons';
import { oceanAudio } from '../utils/ambientOcean';

interface TreasureMapProps {
  selectedDay: number; // 0 = All days overview, 1..4 = Day chapter
  activeCheckpointId: string | null;
  unlockedIds: Set<string>;
  isCruising: boolean;
  cruiseSpeed: 1 | 2;
  onSelectCheckpoint: (cp: Checkpoint) => void;
  onUnlockCheckpoint: (cpId: string) => void;
  onCruiseComplete: () => void;
  onStopCruise: () => void;
}

interface FlattenedCruiseSample {
  coord: [number, number];
  mode: RouteSegment['mode'];
  segmentId: string;
  label: string;
  cumDistKm: number;
  isTurnbackMoment?: boolean;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, s)));
}

function buildDayCruiseSamples(day: number): FlattenedCruiseSample[] {
  const segs = ROUTE_SEGMENTS.filter((s) => s.day === day);
  const samples: FlattenedCruiseSample[] = [];
  let cum = 0;

  for (const seg of segs) {
    const coords = seg.coordinates;
    for (let i = 0; i < coords.length; i++) {
      const c = coords[i];
      if (samples.length > 0) {
        cum += haversineKm(samples[samples.length - 1].coord, c);
      }
      const isTurnback =
        seg.mode === 'detour' &&
        seg.turnbackCoord &&
        Math.hypot(c[0] - seg.turnbackCoord[0], c[1] - seg.turnbackCoord[1]) < 0.004;
      samples.push({
        coord: c,
        mode: seg.mode,
        segmentId: seg.id,
        label: seg.label,
        cumDistKm: cum,
        isTurnbackMoment: Boolean(isTurnback),
      });
    }
  }
  return samples;
}

// Compute gentle pixel offsets for clustered Hobart CBD pins at low zoom so none overlap
function getOverviewPixelOffset(cpId: string, isOverviewZoom: boolean): [number, number] {
  if (!isOverviewZoom) return [0, 0];
  switch (cpId) {
    case 'd2-waterfront-night':
      return [34, -22];
    case 'd3-kirval':
      return [-36, -12];
    case 'd4-salamanca':
      return [-14, 30];
    case 'd4-wharf':
      return [28, 18];
    case 'd4-tmag':
      return [4, -28];
    default:
      return [0, 0];
  }
}

export const TreasureMap: React.FC<TreasureMapProps> = ({
  selectedDay,
  activeCheckpointId,
  unlockedIds,
  isCruising,
  cruiseSpeed,
  onSelectCheckpoint,
  onUnlockCheckpoint,
  onCruiseComplete,
  onStopCruise,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [bearing, setBearing] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(8.8);
  const [cruiseBanner, setCruiseBanner] = useState<{
    text: string;
    isWarning?: boolean;
  } | null>(null);
  const [cruiseProgress, setCruiseProgress] = useState(0);

  const checkpointMarkersRef = useRef<
    Map<string, { marker: maplibregl.Marker; root: Root }>
  >(new Map());
  const anchorMarkersRef = useRef<{ marker: maplibregl.Marker; root: Root }[]>([]);
  const vehicleMarkerRef = useRef<{
    marker: maplibregl.Marker;
    root: Root;
  } | null>(null);

  const unlockedRef = useRef(unlockedIds);
  unlockedRef.current = unlockedIds;
  const onSelectRef = useRef(onSelectCheckpoint);
  onSelectRef.current = onSelectCheckpoint;
  const onUnlockRef = useRef(onUnlockCheckpoint);
  onUnlockRef.current = onUnlockCheckpoint;

  const baseRoutesGeoJSON = useMemo<GeoJSON.FeatureCollection>(() => {
    return {
      type: 'FeatureCollection',
      features: ROUTE_SEGMENTS.map((seg) => ({
        type: 'Feature',
        properties: {
          id: seg.id,
          day: seg.day,
          mode: seg.mode,
          label: seg.label,
        },
        geometry: {
          type: 'LineString',
          coordinates: seg.coordinates,
        },
      })),
    };
  }, []);

  // Initialize MapLibre 2.5D Treasure Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: createTreasureMapStyle(),
      center: [147.56, -43.06],
      zoom: 8.75,
      pitch: 32,
      bearing: -4,
      maxPitch: 60,
      minZoom: 7.2,
      maxZoom: 17.5,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right'
    );

    map.on('rotate', () => setBearing(map.getBearing()));
    map.on('zoom', () => setZoomLevel(map.getZoom()));
    map.on('dragstart', () => {
      // Allow user to interrupt auto-cruise naturally by grabbing the map
    });

    map.on('load', () => {
      // Add full expedition routes source
      map.addSource('expedition-routes', {
        type: 'geojson',
        data: baseRoutesGeoJSON,
      });

      // Add live cruise growing trail source
      map.addSource('cruise-active-trail', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      // 1. Soft parchment casing underneath routes
      map.addLayer({
        id: 'routes-casing',
        type: 'line',
        source: 'expedition-routes',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#faf5e8',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 5.5, 13, 8.5],
          'line-opacity': 0.88,
        },
      });

      // 2. Driving routes (solid warm terracotta-crimson ink)
      map.addLayer({
        id: 'routes-car',
        type: 'line',
        source: 'expedition-routes',
        filter: ['==', ['get', 'mode'], 'car'],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#c2512d',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 3, 13, 4.8],
          'line-opacity': 0.9,
        },
      });

      // 3. Yellow Boat sea cruise (golden wake + seafoam dashed line)
      map.addLayer({
        id: 'routes-boat-glow',
        type: 'line',
        source: 'expedition-routes',
        filter: ['==', ['get', 'mode'], 'boat'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#1d6c7a',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 4.5, 13, 7],
          'line-opacity': 0.78,
        },
      });
      map.addLayer({
        id: 'routes-boat-dash',
        type: 'line',
        source: 'expedition-routes',
        filter: ['==', ['get', 'mode'], 'boat'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#ffd24c',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 2.5, 13, 3.8],
          'line-dasharray': [2.2, 2.2],
        },
      });

      // 4. Bruny Island Ferry (nautical cyan dashed)
      map.addLayer({
        id: 'routes-ferry',
        type: 'line',
        source: 'expedition-routes',
        filter: ['==', ['get', 'mode'], 'ferry'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#1e7888',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 3, 13, 4.5],
          'line-dasharray': [1.5, 2],
        },
      });

      // 5. Waterfront Walking trail (forest green footsteps)
      map.addLayer({
        id: 'routes-walk',
        type: 'line',
        source: 'expedition-routes',
        filter: ['==', ['get', 'mode'], 'walk'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#3e6b48',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 3, 14, 4.5],
          'line-dasharray': [0.8, 1.8],
        },
      });

      // 6. Mount Mangana 2WD Detour (warning amber-crimson dashed track)
      map.addLayer({
        id: 'routes-detour',
        type: 'line',
        source: 'expedition-routes',
        filter: ['==', ['get', 'mode'], 'detour'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#d9381e',
          'line-width': ['interpolate', ['linear'], ['zoom'], 8, 3.2, 13, 5],
          'line-dasharray': [2.4, 2],
        },
      });

      // 7. Live Cruise Active Highlight Trail (bright gold/ivory animated line)
      map.addLayer({
        id: 'cruise-active-glow',
        type: 'line',
        source: 'cruise-active-trail',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#ffef9e',
          'line-width': 9,
          'line-blur': 3,
          'line-opacity': 0.9,
        },
      });
      map.addLayer({
        id: 'cruise-active-core',
        type: 'line',
        source: 'cruise-active-trail',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#c23b1e',
          'line-width': 4.2,
        },
      });

      setMapReady(true);
    });

    mapRef.current = map;

    return () => {
      anchorMarkersRef.current.forEach(({ marker, root }) => {
        marker.remove();
        setTimeout(() => root.unmount(), 0);
      });
      anchorMarkersRef.current = [];
      checkpointMarkersRef.current.forEach(({ marker, root }) => {
        marker.remove();
        setTimeout(() => root.unmount(), 0);
      });
      checkpointMarkersRef.current.clear();
      if (vehicleMarkerRef.current) {
        vehicleMarkerRef.current.marker.remove();
        const r = vehicleMarkerRef.current.root;
        setTimeout(() => r.unmount(), 0);
        vehicleMarkerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, [baseRoutesGeoJSON]);

  // Filter / dim routes based on selectedDay & cruise state
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const routeLayers = [
      'routes-casing',
      'routes-car',
      'routes-boat-glow',
      'routes-boat-dash',
      'routes-ferry',
      'routes-walk',
      'routes-detour',
    ];

    for (const lid of routeLayers) {
      if (!map.getLayer(lid)) continue;
      if (selectedDay === 0) {
        map.setPaintProperty(lid, 'line-opacity', lid === 'routes-casing' ? 0.85 : 0.88);
      } else {
        const activeOpacity = isCruising ? 0.28 : 0.95;
        map.setPaintProperty(lid, 'line-opacity', [
          'case',
          ['==', ['get', 'day'], selectedDay],
          activeOpacity,
          0.14,
        ]);
      }
    }
  }, [selectedDay, isCruising, mapReady]);

  // Fly camera when selectedDay changes (and not focusing a single checkpoint)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (activeCheckpointId) return;

    if (selectedDay === 0) {
      map.flyTo({
        center: [147.56, -43.06],
        zoom: 8.75,
        pitch: 32,
        bearing: -4,
        duration: 1600,
        essential: true,
      });
    } else {
      const ch = DAY_CHAPTERS.find((d) => d.day === selectedDay);
      if (ch) {
        map.flyTo({
          center: ch.camera.center,
          zoom: ch.camera.zoom,
          pitch: ch.camera.pitch,
          bearing: ch.camera.bearing,
          duration: 1600,
          essential: true,
        });
      }
    }
  }, [selectedDay, mapReady]);

  // Fly to active checkpoint when clicked
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !activeCheckpointId) return;
    const cp = CHECKPOINTS.find((c) => c.id === activeCheckpointId);
    if (!cp) return;

    map.flyTo({
      center: cp.coords,
      zoom: cp.cameraZoom ?? 12.6,
      pitch: cp.cameraPitch ?? 42,
      bearing: cp.cameraBearing ?? 0,
      offset: window.innerWidth >= 768 ? [-160, 0] : [0, -110],
      duration: 1400,
      essential: true,
    });
  }, [activeCheckpointId, mapReady]);

  // Render Fixed Anchor Pins (Basecamp 3 Kirval Ct + Hobart Airport)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    anchorMarkersRef.current.forEach(({ marker, root }) => {
      marker.remove();
      setTimeout(() => root.unmount(), 0);
    });
    anchorMarkersRef.current = [];

    const anchors = [
      {
        coords: TRIP_CONFIG.basecamp.coords,
        label: '🏠 大本营 · 3 Kirval Ct',
        sub: '每晚归巢驻地',
        bg: 'bg-[#5a341b] text-[#faf5e8] border-[#f4c44e]',
      },
      {
        coords: TRIP_CONFIG.airport.coords,
        label: '✈️ 霍巴特机场 HBA',
        sub: 'D1 落地 / D4 返程',
        bg: 'bg-[#3b4d59] text-[#faf5e8] border-[#dfcba0]',
      },
    ];

    for (const a of anchors) {
      const el = document.createElement('div');
      el.className = 'pointer-events-auto z-10';
      const root = createRoot(el);
      root.render(
        <div
          onClick={() => {
            map.flyTo({ center: a.coords, zoom: 13.4, pitch: 40, duration: 1200 });
          }}
          className={`cursor-pointer select-none px-2.5 py-1 rounded-full border-2 shadow-md transition-transform hover:scale-105 flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${a.bg}`}
          title={a.sub}
        >
          <span>{a.label}</span>
        </div>
      );
      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -6] })
        .setLngLat(a.coords)
        .addTo(map);
      anchorMarkersRef.current.push({ marker, root });
    }
  }, [mapReady]);

  // Render & Update All 19 Interactive Polaroid/Landmark Checkpoints
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const isOverviewZoom = zoomLevel < 11.4 && selectedDay === 0;

    for (const cp of CHECKPOINTS) {
      let entry = checkpointMarkersRef.current.get(cp.id);
      if (!entry) {
        const el = document.createElement('div');
        const root = createRoot(el);
        const marker = new maplibregl.Marker({
          element: el,
          anchor: 'bottom',
        })
          .setLngLat(cp.coords)
          .addTo(map);
        entry = { marker, root };
        checkpointMarkersRef.current.set(cp.id, entry);
      }

      const offset = getOverviewPixelOffset(cp.id, isOverviewZoom);
      entry.marker.setOffset(offset);

      const isDimmed = selectedDay !== 0 && cp.day !== selectedDay;
      const isSelected = activeCheckpointId === cp.id;
      const isUnlocked = unlockedIds.has(cp.id);
      const cover = MEDIA_BY_ID[cp.coverMediaId];
      const videoCount = cp.mediaIds.filter((id) => MEDIA_BY_ID[id]?.type === 'video').length;

      entry.marker.getElement().style.zIndex = isSelected
        ? '40'
        : cp.isEasterEgg
        ? '28'
        : !isDimmed
        ? '20'
        : '8';

      entry.root.render(
        <div
          onClick={(e) => {
            e.stopPropagation();
            oceanAudio.playStampClick();
            onSelectRef.current(cp);
          }}
          className={`group relative cursor-pointer select-none transition-all duration-300 ${
            isDimmed ? 'opacity-25 scale-75 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Floating Polaroid Hover Preview Card */}
          <div
            className={`flex flex-col items-center transition-transform duration-300 ${
              isSelected
                ? 'scale-115 -translate-y-2'
                : 'group-hover:scale-110 group-hover:-translate-y-1.5'
            }`}
          >
            {/* Polaroid Thumbnail Frame */}
            <div
              className={`relative p-1 pb-2 rounded-sm shadow-[0_6px_16px_rgba(44,33,23,0.34)] border transition-colors ${
                cp.isEasterEgg
                  ? 'bg-[#fff3d6] border-[#d9381e] rotate-2'
                  : isSelected
                  ? 'bg-[#fffdf7] border-[#c2512d] ring-2 ring-[#f4c44e] -rotate-1'
                  : 'bg-[#faf5e8] border-[#8b6f4e] -rotate-2 group-hover:rotate-0'
              }`}
            >
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 overflow-hidden rounded-[2px] bg-[#dfd0af]">
                {cover && (
                  <img
                    src={cover.thumb}
                    alt={cp.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                )}
                {/* Media count pill */}
                <span className="absolute bottom-0.5 right-0.5 px-1 py-[1px] text-[9px] font-bold rounded bg-[#2c2117]/80 text-[#faf5e8] leading-none">
                  {videoCount > 0 ? `🎬${cp.mediaIds.length}` : `${cp.mediaIds.length}P`}
                </span>
              </div>

              {/* Order & Hand-drawn Icon Badge */}
              <div
                className={`absolute -top-2.5 -left-2.5 w-7 h-7 rounded-full border-2 border-[#2c2117] shadow flex items-center justify-center ${
                  cp.isEasterEgg
                    ? 'bg-[#ffcf33] text-[#b92b16] checkpoint-pulse'
                    : isUnlocked
                    ? 'bg-[#dfeed8] text-[#2f5e38]'
                    : 'bg-[#faf5e8] text-[#c2512d]'
                }`}
              >
                <HandDrawnLandmarkIcon kind={cp.icon} className="w-4 h-4" />
              </div>

              {/* Unlocked Stamp Seal */}
              {isUnlocked && (
                <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#c2512d] text-[#faf5e8] border border-[#faf5e8] shadow flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
              )}

              {/* Compact Label */}
              <div className="mt-1 max-w-[78px] sm:max-w-[92px] text-center">
                <p className="text-[10px] font-bold text-[#2c2117] truncate leading-tight">
                  {cp.title.split(' · ')[0]}
                </p>
              </div>
            </div>

            {/* Pin Stem */}
            <div
              className={`w-2.5 h-2.5 rotate-45 -mt-1.5 border-r border-b ${
                cp.isEasterEgg
                  ? 'bg-[#fff3d6] border-[#d9381e]'
                  : 'bg-[#faf5e8] border-[#8b6f4e]'
              }`}
            />
          </div>
        </div>
      );
    }
  }, [mapReady, selectedDay, activeCheckpointId, unlockedIds, zoomLevel]);

  // Live Auto-Cruise Engine (Animates Car / Yellow Speedboat / Ferry + Easter Egg!)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const trailSource = map.getSource('cruise-active-trail') as
      | maplibregl.GeoJSONSource
      | undefined;

    if (!isCruising || selectedDay === 0) {
      setCruiseBanner(null);
      setCruiseProgress(0);
      trailSource?.setData({ type: 'FeatureCollection', features: [] });
      if (vehicleMarkerRef.current) {
        vehicleMarkerRef.current.marker.remove();
        const r = vehicleMarkerRef.current.root;
        setTimeout(() => r.unmount(), 0);
        vehicleMarkerRef.current = null;
      }
      return;
    }

    const samples = buildDayCruiseSamples(selectedDay);
    if (samples.length < 2) {
      onCruiseComplete();
      return;
    }

    const dayCheckpoints = CHECKPOINTS.filter((c) => c.day === selectedDay);
    const triggeredThisRun = new Set<string>();
    let turnbackShown = false;

    // Create moving vehicle marker
    const el = document.createElement('div');
    el.style.zIndex = '50';
    const root = createRoot(el);
    const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat(samples[0].coord)
      .addTo(map);
    vehicleMarkerRef.current = { marker, root };

    const baseDurationMs = 15500; // ~15.5s at 1x speed per day chapter
    let startTs: number | null = null;
    let rafId = 0;
    let lastCameraTs = 0;

    const step = (ts: number) => {
      if (startTs === null) startTs = ts;
      const elapsed = (ts - startTs) * cruiseSpeed;
      const t = Math.min(1, elapsed / baseDurationMs);
      setCruiseProgress(t);

      const floatIdx = t * (samples.length - 1);
      const idx = Math.floor(floatIdx);
      const frac = floatIdx - idx;
      const cur = samples[idx];
      const next = samples[Math.min(samples.length - 1, idx + 1)];

      const interpLon = cur.coord[0] + (next.coord[0] - cur.coord[0]) * frac;
      const interpLat = cur.coord[1] + (next.coord[1] - cur.coord[1]) * frac;
      const interpCoord: [number, number] = [interpLon, interpLat];

      marker.setLngLat(interpCoord);

      const iconMode: 'car' | 'boat' | 'ferry' | 'walk' =
        cur.mode === 'boat'
          ? 'boat'
          : cur.mode === 'ferry'
          ? 'ferry'
          : cur.mode === 'walk'
          ? 'walk'
          : 'car';
      root.render(<VehicleTokenSVG mode={iconMode} />);

      // Update live growing trail
      const trailCoords = samples.slice(0, idx + 1).map((s) => s.coord);
      trailCoords.push(interpCoord);
      trailSource?.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: trailCoords,
            },
          },
        ],
      });

      // Trigger Mount Mangana 2WD Turn-back Easter Egg Banner!
      if (cur.isTurnbackMoment && !turnbackShown) {
        turnbackShown = true;
        oceanAudio.playStampClick();
        setCruiseBanner({
          text: '⚠️ 前方 Mount Mangana 砂石险路！非四驱车底盘告急，果断原地掉头撤退离岛！',
          isWarning: true,
        });
      } else if (!cur.isTurnbackMoment && cur.mode !== 'detour') {
        setCruiseBanner({
          text: `${
            cur.mode === 'boat'
              ? '🚤 黄色冲锋快艇巡航'
              : cur.mode === 'ferry'
              ? '⛴️ 跨海渡轮航行'
              : cur.mode === 'walk'
              ? '🚶 海滨漫步'
              : '🚗 公路自驾推进'
          } · ${cur.label}`,
          isWarning: false,
        });
      }

      // Unlock nearby checkpoints automatically as vehicle passes
      for (const cp of dayCheckpoints) {
        if (!triggeredThisRun.has(cp.id)) {
          const dist = haversineKm(interpCoord, cp.coords);
          if (dist < 2.2) {
            triggeredThisRun.add(cp.id);
            if (!unlockedRef.current.has(cp.id)) {
              oceanAudio.playStampClick();
              onUnlockRef.current(cp.id);
            }
          }
        }
      }

      // Smoothly pan camera every ~450ms to follow the vehicle gently
      if (ts - lastCameraTs > 450) {
        lastCameraTs = ts;
        map.easeTo({
          center: interpCoord,
          zoom: selectedDay === 4 ? 14.3 : cur.mode === 'boat' ? 11.1 : 10.2,
          pitch: 42,
          duration: 500,
          easing: (x) => x,
        });
      }

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        // Ensure all checkpoints of the day unlock at end of cruise
        dayCheckpoints.forEach((cp) => onUnlockRef.current(cp.id));
        setTimeout(() => {
          onCruiseComplete();
        }, 900);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      if (vehicleMarkerRef.current) {
        vehicleMarkerRef.current.marker.remove();
        const r = vehicleMarkerRef.current.root;
        setTimeout(() => r.unmount(), 0);
        vehicleMarkerRef.current = null;
      }
    };
  }, [isCruising, selectedDay, cruiseSpeed, mapReady]);

  const handleResetCompass = () => {
    onStopCruise();
    mapRef.current?.flyTo({
      center: [147.56, -43.06],
      zoom: 8.75,
      pitch: 32,
      bearing: 0,
      duration: 1200,
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* MapLibre Canvas */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Aged Parchment Vignette & Decorative Frame Border */}
      <div className="absolute inset-0 parchment-vignette z-10" />
      <div className="pointer-events-none absolute inset-2 sm:inset-3 border-2 border-[#6e5236]/35 rounded-xl z-10">
        <div className="absolute inset-1 border border-dashed border-[#6e5236]/25 rounded-lg" />
      </div>

      {/* Live Cruise Story Banner (Top Center below Title) */}
      {isCruising && cruiseBanner && (
        <div className="absolute top-22 sm:top-24 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-lg pointer-events-none">
          <div
            className={`px-4 py-2.5 rounded-xl border-2 shadow-xl backdrop-blur-md transition-all ${
              cruiseBanner.isWarning
                ? 'bg-[#fff0cc]/95 border-[#d9381e] text-[#8f1d0c] animate-bounce'
                : 'bg-[#faf5e8]/92 border-[#6e5236] text-[#2c2117]'
            }`}
          >
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
              <span>{cruiseBanner.text}</span>
              <span className="text-[11px] font-mono opacity-75 shrink-0">
                {Math.round(cruiseProgress * 100)}%
              </span>
            </div>
            <div className="mt-1.5 w-full h-1.5 bg-[#dfd0af] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  cruiseBanner.isWarning ? 'bg-[#d9381e]' : 'bg-[#c2512d]'
                }`}
                style={{ width: `${Math.round(cruiseProgress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Hand-Drawn Nautical Compass Rose & Map Legend (Bottom Left, above chapter bar) */}
      <div className="absolute left-3 sm:left-5 bottom-28 sm:bottom-28 z-20 flex flex-col items-start gap-2.5">
        <button
          onClick={handleResetCompass}
          title="点击回正北方并俯瞰全岛"
          className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#faf5e8]/90 border-2 border-[#6e5236] shadow-[0_4px_14px_rgba(44,33,23,0.25)] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
        >
          <svg
            viewBox="0 0 64 64"
            className="w-12 h-12 sm:w-14 sm:h-14 transition-transform duration-150"
            style={{ transform: `rotate(${-bearing}deg)` }}
          >
            <circle cx="32" cy="32" r="27" fill="none" stroke="#8c6d46" strokeWidth="1.2" strokeDasharray="2 2" />
            <polygon points="32,6 37,27 32,24 27,27" fill="#c2512d" stroke="#2c2117" strokeWidth="1" />
            <polygon points="32,58 37,37 32,40 27,37" fill="#dfd0af" stroke="#2c2117" strokeWidth="1" />
            <polygon points="6,32 27,27 24,32 27,37" fill="#dfd0af" stroke="#2c2117" strokeWidth="1" />
            <polygon points="58,32 37,27 40,32 37,37" fill="#dfd0af" stroke="#2c2117" strokeWidth="1" />
            <circle cx="32" cy="32" r="3.5" fill="#c99738" stroke="#2c2117" strokeWidth="1.2" />
            <text x="32" y="16" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#faf5e8">
              N
            </text>
          </svg>
        </button>

        {/* Compact Nautical Route Legend (Desktop) */}
        <div className="hidden md:flex flex-col gap-1 px-3 py-2 rounded-lg bg-[#faf5e8]/88 border border-[#8c6d46]/60 shadow-sm text-[11px] text-[#4a3725] backdrop-blur-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-[3px] bg-[#c2512d] rounded-full inline-block" />
            <span>公路自驾</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 border-b-2 border-dashed border-[#eab023] bg-[#1d6c7a]/20 inline-block" />
            <span>黄色快艇出海</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 border-b-2 border-dashed border-[#1e7888] inline-block" />
            <span>布鲁尼轮渡</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-5 border-b-2 border-dashed border-[#d9381e] inline-block" />
            <span>非4WD劝退折返</span>
          </div>
        </div>
      </div>
    </div>
  );
};
