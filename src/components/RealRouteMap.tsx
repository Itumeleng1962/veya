import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowUpRight, Loader2, Navigation, RotateCcw } from 'lucide-react';
import {
  DESTINATIONS,
  JOHANNESBURG_HUB,
  formatRands,
  type Destination,
} from '../data/destinations';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

interface RouteMetrics {
  distanceMeters: number;
  durationMillis: number;
}

interface CachedOsrmRoute {
  coordinates: [number, number][];
  distanceMeters: number;
  durationMillis: number;
}

const osrmRouteCache: Record<string, CachedOsrmRoute> = {};

interface RealRouteMapProps {
  selectedDestination: Destination;
  showAllDestinations?: boolean;
  onSelectDestination?: (dest: Destination) => void;
  onOpenDestinationPage?: (slug: string) => void;
  heightClass?: string;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function formatDistance(meters: number): string {
  if (!meters) return '—';
  return `${Math.round(meters / 1000).toLocaleString('en-ZA')} km`;
}

function formatDuration(millis: number): string {
  if (!millis) return '—';
  const totalMins = Math.round(millis / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err instanceof Error ? err.message : err ?? '');
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429') ||
    msg.includes('Quota')
  );
}

function estimateRoadFallback(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
): RouteMetrics {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusMeters = 6371000;
  const dLat = toRad(dest.lat - origin.lat);
  const dLng = toRad(dest.lng - origin.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(origin.lat)) *
      Math.cos(toRad(dest.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightMeters = earthRadiusMeters * c;
  const estimatedRoadMeters = straightMeters * 1.18;
  const avgSpeedMetersPerMs = (85 * 1000) / 3600000;
  return {
    distanceMeters: estimatedRoadMeters,
    durationMillis: estimatedRoadMeters / avgSpeedMetersPerMs,
  };
}

function createHubIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [44, 24],
    iconAnchor: [22, 12],
    popupAnchor: [0, -14],
    html: `<div style="display:flex;align-items:center;justify-content:center;width:44px;height:24px;border-radius:6px;background:#e2e6cf;border:2px solid #283e39;color:#283e39;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,0.35);">JHB</div>`,
  });
}

function createDestinationIcon(isSelected: boolean): L.DivIcon {
  const size = isSelected ? 28 : 20;
  const fill = isSelected ? '#79aba1' : '#283e39';
  const stroke = isSelected ? '#283e39' : '#e2e6cf';
  const inner = isSelected ? '#182824' : '#e2e6cf';
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
    html: `<svg width="${size}" height="${size}" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35));"><circle cx="14" cy="14" r="11.5" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/><circle cx="14" cy="14" r="4" fill="${inner}"/></svg>`,
  });
}

function buildPopupElement(
  dest: Destination,
  onOpenDestinationPage?: (slug: string) => void,
): HTMLElement {
  const container = document.createElement('div');
  container.style.color = '#283e39';
  container.style.minWidth = '180px';
  container.style.fontFamily = "'Manrope', system-ui, sans-serif";

  const meta = document.createElement('p');
  meta.textContent = `${dest.province.toUpperCase()} · ${dest.nights} NIGHTS`;
  meta.style.margin = '0';
  meta.style.fontSize = '10px';
  meta.style.fontWeight = '600';
  meta.style.letterSpacing = '0.06em';
  meta.style.color = '#55696c';
  meta.style.fontFamily = "'JetBrains Mono', monospace";
  container.appendChild(meta);

  const title = document.createElement('p');
  title.textContent = dest.name;
  title.style.margin = '4px 0 0 0';
  title.style.fontSize = '14px';
  title.style.fontWeight = '700';
  title.style.color = '#283e39';
  container.appendChild(title);

  const price = document.createElement('p');
  price.textContent = `From ${formatRands(dest.price)} pp`;
  price.style.margin = '4px 0 0 0';
  price.style.fontSize = '12px';
  price.style.fontWeight = '600';
  price.style.color = '#283e39';
  price.style.fontFamily = "'JetBrains Mono', monospace";
  container.appendChild(price);

  if (onOpenDestinationPage) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Open Getaway Page ->';
    btn.style.marginTop = '8px';
    btn.style.padding = '0';
    btn.style.border = 'none';
    btn.style.background = 'transparent';
    btn.style.cursor = 'pointer';
    btn.style.fontSize = '12px';
    btn.style.fontWeight = '700';
    btn.style.color = '#283e39';
    btn.style.textDecoration = 'underline';
    btn.style.textDecorationColor = '#79aba1';
    btn.style.textDecorationThickness = '2px';
    btn.style.textUnderlineOffset = '3px';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onOpenDestinationPage(dest.slug);
    });
    container.appendChild(btn);
  }

  return container;
}

function RouteTelemetryHeader({
  selectedDestination,
  loading,
  error,
  metrics,
  isEstimated,
}: {
  selectedDestination: Destination;
  loading: boolean;
  error: string | null;
  metrics: RouteMetrics | null;
  isEstimated?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#83969e]/25 bg-[#1e302c] px-5 py-4 text-[#e2e6cf]">
      <div className="flex items-center gap-3">
        <Navigation className="h-4 w-4 text-[#79aba1]" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold text-[#f3f5ea]">
            Johannesburg → {selectedDestination.place}
          </p>
          <p className="font-mono-tabular text-[11px] text-[#83969e]">
            {selectedDestination.coordinates} · {selectedDestination.province}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 font-mono-tabular text-xs">
        {loading ? (
          <span className="inline-flex items-center gap-1.5 text-[#79aba1]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Computing route...</span>
          </span>
        ) : error && !metrics ? (
          <span className="text-[#e2e6cf]/75">{error}</span>
        ) : metrics ? (
          <>
            <div>
              <span className="text-[#83969e]">
                {isEstimated ? 'EST. ROAD DISTANCE ' : 'ROAD DISTANCE '}
              </span>
              <span className="font-semibold text-[#79aba1]">
                {formatDistance(metrics.distanceMeters)}
              </span>
            </div>
            <div>
              <span className="text-[#83969e]">
                {isEstimated ? 'EST. DRIVE TIME ' : 'DRIVE TIME '}
              </span>
              <span className="font-semibold text-[#f3f5ea]">
                {formatDuration(metrics.durationMillis)}
              </span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

function FreeLeafletRouteMap({
  selectedDestination,
  showAllDestinations = false,
  onSelectDestination,
  onOpenDestinationPage,
  heightClass = 'h-[440px] lg:h-[540px]',
}: RealRouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const onSelectDestinationRef = useRef(onSelectDestination);
  const onOpenDestinationPageRef = useRef(onOpenDestinationPage);

  useEffect(() => {
    onSelectDestinationRef.current = onSelectDestination;
    onOpenDestinationPageRef.current = onOpenDestinationPage;
  });

  const [retryNonce, setRetryNonce] = useState(0);
  const [metrics, setMetrics] = useState<RouteMetrics | null>(null);
  const [routeStatus, setRouteStatus] = useState<{
    loading: boolean;
    error: string | null;
    isEstimated: boolean;
  }>({ loading: true, error: null, isEstimated: false });

  // Initialize Leaflet map once per mount
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [-29.0, 25.0],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        attribution:
          'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, Intermap, USGS, METI/NASA',
        maxZoom: 18,
      },
    ).addTo(map);

    const routeLayer = L.layerGroup().addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    L.marker([JOHANNESBURG_HUB.lat, JOHANNESBURG_HUB.lng], {
      icon: createHubIcon(),
      title: 'Johannesburg Departure Hub',
      zIndexOffset: 300,
    })
      .bindPopup(
        '<div style="color:#283e39;font-family:Manrope,sans-serif;font-size:12px;"><strong>Johannesburg Departure Hub</strong><br/>Free return transfer origin</div>',
        { autoPan: false },
      )
      .addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;
    routeLayerRef.current = routeLayer;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Update destination markers when selection or mode changes
  useEffect(() => {
    const markersLayer = markersLayerRef.current;
    if (!markersLayer) return;

    markersLayer.clearLayers();
    const markersToRender = showAllDestinations
      ? DESTINATIONS
      : [selectedDestination];

    markersToRender.forEach((dest) => {
      const isSelected = dest.slug === selectedDestination.slug;
      const marker = L.marker([dest.lat, dest.lng], {
        icon: createDestinationIcon(isSelected),
        title: `${dest.name} (${dest.province})`,
        zIndexOffset: isSelected ? 500 : 100,
      });

      marker.bindPopup(
        () => buildPopupElement(dest, onOpenDestinationPageRef.current),
        { autoPan: false, maxWidth: 240 },
      );

      marker.on('click', () => {
        onSelectDestinationRef.current?.(dest);
      });

      marker.addTo(markersLayer);

      if (isSelected) {
        marker.openPopup();
      }
    });
  }, [selectedDestination, showAllDestinations]);

  // Fetch OSRM driving route from Johannesburg to selected destination
  useEffect(() => {
    const map = mapInstanceRef.current;
    const routeLayer = routeLayerRef.current;
    if (!map || !routeLayer) return;

    const cacheKey = `${JOHANNESBURG_HUB.lat},${JOHANNESBURG_HUB.lng}->${selectedDestination.lat},${selectedDestination.lng}`;
    const cached = osrmRouteCache[cacheKey];

    const drawRoute = (
      coordinates: [number, number][],
      isDashed: boolean,
    ) => {
      routeLayer.clearLayers();
      const polyline = L.polyline(coordinates, {
        color: '#283e39',
        weight: isDashed ? 4 : 7,
        opacity: isDashed ? 0.55 : 0.35,
        dashArray: isDashed ? '8 8' : undefined,
      }).addTo(routeLayer);

      L.polyline(coordinates, {
        color: '#79aba1',
        weight: isDashed ? 3 : 4.5,
        opacity: 0.95,
        dashArray: isDashed ? '8 8' : undefined,
      }).addTo(routeLayer);

      map.fitBounds(polyline.getBounds(), { padding: [52, 52], maxZoom: 10 });
    };

    if (cached && retryNonce === 0) {
      drawRoute(cached.coordinates, false);
      setMetrics({
        distanceMeters: cached.distanceMeters,
        durationMillis: cached.durationMillis,
      });
      setRouteStatus({ loading: false, error: null, isEstimated: false });
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    setRouteStatus({ loading: true, error: null, isEstimated: false });

    const url = `https://router.project-osrm.org/route/v1/driving/${JOHANNESBURG_HUB.lng},${JOHANNESBURG_HUB.lat};${selectedDestination.lng},${selectedDestination.lat}?overview=full&geometries=geojson`;

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Routing HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const primary = data?.routes?.[0];
        const rawCoords: [number, number][] | undefined =
          primary?.geometry?.coordinates;

        if (!primary || !Array.isArray(rawCoords) || rawCoords.length === 0) {
          throw new Error('No road geometry returned');
        }

        const latLngCoords: [number, number][] = rawCoords.map(([lng, lat]) => [
          lat,
          lng,
        ]);
        const nextMetrics: RouteMetrics = {
          distanceMeters: Number(primary.distance) || 0,
          durationMillis: (Number(primary.duration) || 0) * 1000,
        };

        osrmRouteCache[cacheKey] = {
          coordinates: latLngCoords,
          ...nextMetrics,
        };

        drawRoute(latLngCoords, false);
        setMetrics(nextMetrics);
        setRouteStatus({ loading: false, error: null, isEstimated: false });
      })
      .catch(() => {
        if (cancelled) return;
        const fallbackMetrics = estimateRoadFallback(
          JOHANNESBURG_HUB,
          selectedDestination,
        );
        drawRoute(
          [
            [JOHANNESBURG_HUB.lat, JOHANNESBURG_HUB.lng],
            [selectedDestination.lat, selectedDestination.lng],
          ],
          true,
        );
        setMetrics(fallbackMetrics);
        setRouteStatus({
          loading: false,
          error: 'Live road geometry unreachable; showing estimated corridor.',
          isEstimated: true,
        });
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [selectedDestination, retryNonce]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#83969e]/30 bg-[#314b45] shadow-sm">
      <RouteTelemetryHeader
        selectedDestination={selectedDestination}
        loading={routeStatus.loading}
        error={routeStatus.error}
        metrics={metrics}
        isEstimated={routeStatus.isEstimated}
      />

      <div className={`relative z-0 w-full ${heightClass}`}>
        <div ref={mapContainerRef} className="h-full w-full bg-[#1e302c]" />
      </div>

      {routeStatus.error && (
        <div className="flex items-center justify-between border-t border-[#83969e]/25 bg-[#1e302c] px-5 py-3 text-xs text-[#e2e6cf]/80">
          <span>{routeStatus.error}</span>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="inline-flex items-center gap-1.5 font-semibold text-[#79aba1] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reload</span>
          </button>
        </div>
      )}
    </div>
  );
}

function RoutePolylineController({
  origin,
  destination,
  retryNonce,
  onMetrics,
  onRouteStatus,
}: {
  origin: google.maps.LatLngLiteral;
  destination: google.maps.LatLngLiteral;
  retryNonce: number;
  onMetrics: (metrics: RouteMetrics | null) => void;
  onRouteStatus: (status: { loading: boolean; error: string | null }) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);

  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const onMetricsRef = useRef(onMetrics);
  const onStatusRef = useRef(onRouteStatus);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    onMetricsRef.current = onMetrics;
    onStatusRef.current = onRouteStatus;
  });

  const originKey = `${origin.lat},${origin.lng}`;
  const destKey = `${destination.lat},${destination.lng}`;

  useEffect(() => {
    if (!routesLib || !map) return;

    const requestKey = `${originKey}->${destKey}:DRIVING:${retryNonce}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      onStatusRef.current({ loading: false, error: null });
      return;
    }

    let cancelled = false;
    let activePromise: ComputeRoutesPromise;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: originRef.current,
        destination: destinationRef.current,
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onStatusRef.current({ loading: true, error: null });

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onStatusRef.current({ loading: false, error: null });

        if (!routes || routes.length === 0) {
          onMetricsRef.current(null);
          onStatusRef.current({
            loading: false,
            error: 'Route preview unavailable.',
          });
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#79aba1',
            strokeWeight: 5,
            strokeOpacity: 0.95,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        onMetricsRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onMetricsRef.current(null);

        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onStatusRef.current({
          loading: false,
          error: 'Could not compute driving route right now.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destKey, retryNonce]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function GoogleRouteMap({
  selectedDestination,
  showAllDestinations = false,
  onSelectDestination,
  onOpenDestinationPage,
  heightClass = 'h-[440px] lg:h-[540px]',
  onFallbackToFree,
}: RealRouteMapProps & { onFallbackToFree: () => void }) {
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();

  const [retryNonce, setRetryNonce] = useState(0);
  const [metrics, setMetrics] = useState<RouteMetrics | null>(null);
  const [routeStatus, setRouteStatus] = useState<{
    loading: boolean;
    error: string | null;
  }>({ loading: false, error: null });

  const [activeMarkerSlug, setActiveMarkerSlug] = useState<string | null>(
    selectedDestination.slug,
  );
  const activeMarkerSlugRef = useRef<string | null>(selectedDestination.slug);
  const [activeAnchor, setActiveAnchor] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);

  const markerInstancesRef = useRef<
    Record<string, google.maps.marker.AdvancedMarkerElement | null>
  >({});

  const setMarkerRef = useCallback(
    (slug: string) => (el: google.maps.marker.AdvancedMarkerElement | null) => {
      markerInstancesRef.current[slug] = el;
      if (slug === activeMarkerSlugRef.current) {
        setActiveAnchor(el);
      }
    },
    [],
  );

  useEffect(() => {
    activeMarkerSlugRef.current = activeMarkerSlug;
    setActiveAnchor(
      activeMarkerSlug ? markerInstancesRef.current[activeMarkerSlug] ?? null : null,
    );
  }, [activeMarkerSlug]);

  useEffect(() => {
    setActiveMarkerSlug(selectedDestination.slug);
  }, [selectedDestination.slug]);

  useEffect(() => {
    if (
      loadingStatus === APILoadingStatus.FAILED ||
      loadingStatus === APILoadingStatus.AUTH_FAILURE
    ) {
      onFallbackToFree();
    }
  }, [loadingStatus, onFallbackToFree]);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <FreeLeafletRouteMap
        selectedDestination={selectedDestination}
        showAllDestinations={showAllDestinations}
        onSelectDestination={onSelectDestination}
        onOpenDestinationPage={onOpenDestinationPage}
        heightClass={heightClass}
      />
    );
  }

  const markersToRender = showAllDestinations ? DESTINATIONS : [selectedDestination];

  const activeInfoDest =
    markersToRender.find((d) => d.slug === activeMarkerSlug) ?? null;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#83969e]/30 bg-[#314b45] shadow-sm">
      <RouteTelemetryHeader
        selectedDestination={selectedDestination}
        loading={routeStatus.loading}
        error={routeStatus.error}
        metrics={metrics}
      />

      <div className={`relative w-full ${heightClass}`}>
        {!isLoaded && (
          <div className="skeleton-shimmer absolute inset-0 z-10 flex items-center justify-center bg-[#1e302c]">
            <span className="font-mono-tabular text-xs text-[#e2e6cf]/75">
              Loading map...
            </span>
          </div>
        )}

        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: -29.0, lng: 25.0 }}
          defaultZoom={5}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeControl={false}
          streetViewControl={false}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker
            position={{ lat: JOHANNESBURG_HUB.lat, lng: JOHANNESBURG_HUB.lng }}
            title="Johannesburg Departure Hub"
          >
            <Pin
              background="#e2e6cf"
              borderColor="#283e39"
              glyphColor="#283e39"
              glyphText="JHB"
            />
          </AdvancedMarker>

          {markersToRender.map((dest) => {
            const isSelected = dest.slug === selectedDestination.slug;
            return (
              <AdvancedMarker
                key={dest.slug}
                ref={setMarkerRef(dest.slug)}
                position={{ lat: dest.lat, lng: dest.lng }}
                title={`${dest.name} (${dest.province})`}
                zIndex={isSelected ? 20 : 1}
                onClick={() => {
                  setActiveMarkerSlug(dest.slug);
                  onSelectDestination?.(dest);
                }}
              >
                <Pin
                  background={isSelected ? '#79aba1' : '#283e39'}
                  borderColor={isSelected ? '#283e39' : '#e2e6cf'}
                  glyphColor={isSelected ? '#182824' : '#e2e6cf'}
                  scale={isSelected ? 1.25 : 0.95}
                />
              </AdvancedMarker>
            );
          })}

          {activeInfoDest && activeAnchor && (
            <InfoWindow
              anchor={activeAnchor}
              onCloseClick={() => setActiveMarkerSlug(null)}
              maxWidth={260}
            >
              <div className="p-1 text-[#283e39]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#55696c]">
                  {activeInfoDest.province} · {activeInfoDest.nights} nights
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[#283e39]">
                  {activeInfoDest.name}
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-[#283e39]">
                  From {formatRands(activeInfoDest.price)} pp
                </p>
                {onOpenDestinationPage && (
                  <button
                    type="button"
                    onClick={() => onOpenDestinationPage(activeInfoDest.slug)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#283e39] underline decoration-[#79aba1] decoration-2 underline-offset-2"
                  >
                    <span>Open Getaway Page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </InfoWindow>
          )}

          <RoutePolylineController
            origin={{ lat: JOHANNESBURG_HUB.lat, lng: JOHANNESBURG_HUB.lng }}
            destination={{
              lat: selectedDestination.lat,
              lng: selectedDestination.lng,
            }}
            retryNonce={retryNonce}
            onMetrics={setMetrics}
            onRouteStatus={setRouteStatus}
          />
        </GoogleMap>
      </div>

      {routeStatus.error && (
        <div className="flex items-center justify-between border-t border-[#83969e]/25 bg-[#1e302c] px-5 py-3 text-xs text-[#e2e6cf]/80">
          <span>Route polyline could not be computed for this view.</span>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="inline-flex items-center gap-1.5 font-semibold text-[#79aba1] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reload</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function RealRouteMap(props: RealRouteMapProps) {
  const [googleFailed, setGoogleFailed] = useState(false);

  useEffect(() => {
    const onAuthOrQuotaFailure = () => setGoogleFailed(true);
    window.addEventListener('gmp-quota-exceeded', onAuthOrQuotaFailure);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', onAuthOrQuotaFailure);
  }, []);

  if (!MAPS_API_KEY || googleFailed) {
    return <FreeLeafletRouteMap {...props} />;
  }

  return (
    <GoogleRouteMap
      {...props}
      onFallbackToFree={() => setGoogleFailed(true)}
    />
  );
}
