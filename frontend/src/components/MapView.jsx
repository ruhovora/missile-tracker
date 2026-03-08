import { useEffect, useState, Fragment } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { format } from 'date-fns';

// ── Icon factories ─────────────────────────────────────────────────────────────

function launchIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div class="launch-marker" style="
      width: 14px; height: 14px;
      background: ${color};
      border: 2px solid white;
      border-radius: 50%;
      color: ${color};
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
}

function explosionIcon(color) {
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative; width:28px; height:28px;">
        <div class="explosion-ring" style="width:20px;height:20px;border-color:${color};top:50%;left:50%;"></div>
        <div class="explosion-ring" style="width:20px;height:20px;border-color:${color};top:50%;left:50%;"></div>
        <div class="explosion-ring" style="width:20px;height:20px;border-color:${color};top:50%;left:50%;"></div>
        <div style="
          position:absolute; top:50%; left:50%;
          transform:translate(-50%,-50%);
          width:8px; height:8px;
          background:${color};
          border-radius:50%;
          border:2px solid white;
          box-shadow: 0 0 8px ${color};
        "></div>
      </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
}

function interceptIcon() {
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative; width:28px; height:28px;">
        <div class="intercept-marker" style="
          position:absolute; top:50%; left:50%;
          transform:translate(-50%,-50%);
          width:14px; height:14px;
          background:#22c55e;
          border-radius:50%;
          border:2px solid white;
        "></div>
      </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
}

function missileIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div class="missile-dot" style="
      width: 10px; height: 10px;
      background: white;
      border: 2px solid ${color};
      border-radius: 50%;
      color: ${color};
      box-shadow: 0 0 6px ${color};
    "></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5]
  });
}

function plainIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width: 10px; height: 10px;
      background: ${color};
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 0 4px ${color};
    "></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5]
  });
}

// ── Animated missile that travels from origin → target ─────────────────────────

function AnimatedMissile({ event, color }) {
  const [pos, setPos] = useState([event.origin_lat, event.origin_lng]);

  useEffect(() => {
    const STEPS = 120;
    const DURATION_MS = 4000; // full trip in 4 seconds, then loops
    const INTERVAL = DURATION_MS / STEPS;
    let step = 0;

    const id = setInterval(() => {
      step = (step + 1) % (STEPS + 30); // 30-step pause at end before reset
      const t = Math.min(step / STEPS, 1);
      setPos([
        event.origin_lat + (event.target_lat - event.origin_lat) * t,
        event.origin_lng + (event.target_lng - event.origin_lng) * t
      ]);
    }, INTERVAL);

    return () => clearInterval(id);
  }, [event]);

  return (
    <Marker position={pos} icon={missileIcon(color)} zIndexOffset={1000}>
      <Popup>
        <strong>{event.title}</strong><br />
        <span style={{ color: '#888' }}>In flight</span>
      </Popup>
    </Marker>
  );
}

// ── Fly-to helper ──────────────────────────────────────────────────────────────

function FlyToEvent({ event }) {
  const map = useMap();
  useEffect(() => {
    if (!event) return;
    const lat = event.target_lat || event.origin_lat;
    const lng = event.target_lng || event.origin_lng;
    if (lat && lng) map.flyTo([lat, lng], 6, { duration: 1.5 });
  }, [event, map]);
  return null;
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function MapView({ events, selectedEvent, onSelectEvent, eventTypeColors }) {
  return (
    <MapContainer center={[32, 53]} zoom={5} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
      />

      <FlyToEvent event={selectedEvent} />

      {events.map(event => {
        const color = eventTypeColors[event.event_type] || eventTypeColors.unknown;
        const hasOrigin = !!(event.origin_lat && event.origin_lng);
        const hasTarget = !!(event.target_lat && event.target_lng);
        const hasBoth = hasOrigin && hasTarget;
        const type = event.event_type;

        const popupContent = (label) => (
          <div style={{ fontSize: 13 }}>
            <strong>{event.title}</strong><br />
            <span style={{ color: '#888' }}>{label}: {event[label === 'Origin' ? 'origin_name' : 'target_name'] || 'Unknown'}</span><br />
            <span style={{ color: '#888' }}>{format(new Date(event.occurred_at), 'PPp')}</span>
          </div>
        );

        return (
          <Fragment key={event.id}>
            {/* Trajectory line */}
            {hasBoth && (
              <Polyline
                positions={[[event.origin_lat, event.origin_lng], [event.target_lat, event.target_lng]]}
                color={color}
                weight={selectedEvent?.id === event.id ? 2.5 : 1.5}
                opacity={selectedEvent?.id === event.id ? 0.9 : 0.45}
                dashArray="6, 5"
              />
            )}

            {/* Animated missile dot traveling along path */}
            {hasBoth && (
              <AnimatedMissile event={event} color={color} />
            )}

            {/* Origin marker — pulsing launch glow */}
            {hasOrigin && (
              <Marker
                position={[event.origin_lat, event.origin_lng]}
                icon={launchIcon(color)}
                eventHandlers={{ click: () => onSelectEvent(event) }}
              >
                <Popup>{popupContent('Origin')}</Popup>
              </Marker>
            )}

            {/* Target / impact marker */}
            {hasTarget && (
              <Marker
                position={[event.target_lat, event.target_lng]}
                icon={
                  type === 'intercept'
                    ? interceptIcon()
                    : explosionIcon(type === 'impact' || type === 'airstrike' ? color : '#f97316')
                }
                eventHandlers={{ click: () => onSelectEvent(event) }}
              >
                <Popup>{popupContent('Target')}</Popup>
              </Marker>
            )}

          </Fragment>
        );
      })}
    </MapContainer>
  );
}
