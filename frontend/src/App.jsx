import { useState, useEffect, useCallback } from 'react';
import MapView from './components/MapView';
import EventList from './components/EventList';
import EventForm from './components/EventForm';
import { getEvents, deleteEvent } from './api';
import { Analytics } from '@vercel/analytics/react';

const EVENT_TYPE_COLORS = {
  launch: '#ef4444',
  impact: '#f97316',
  intercept: '#22c55e',
  airstrike: '#a855f7',
  drone: '#3b82f6',
  unknown: '#94a3b8'
};

export default function App() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const loadEvents = useCallback(async () => {
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
    // Refresh every 60 seconds
    const interval = setInterval(loadEvents, 60000);
    return () => clearInterval(interval);
  }, [loadEvents]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    await deleteEvent(id);
    setEvents(prev => prev.filter(e => e.id !== id));
    if (selectedEvent?.id === id) setSelectedEvent(null);
  };

  const handleSaved = (event) => {
    setEvents(prev => {
      const exists = prev.find(e => e.id === event.id);
      return exists
        ? prev.map(e => e.id === event.id ? event : e)
        : [event, ...prev];
    });
    setShowForm(false);
    setEditingEvent(null);
  };

  const filteredEvents = filter === 'all'
    ? events
    : events.filter(e => e.event_type === filter);

  const eventTypes = ['all', 'launch', 'impact', 'intercept', 'airstrike', 'drone', 'unknown'];

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
          <h1 className="text-white font-bold text-lg tracking-wide">MISSILE TRACKER</h1>
          <span className="text-slate-400 text-sm">Iran War Monitor</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm">{events.length} events</span>
          <button
            onClick={() => { setEditingEvent(null); setShowForm(true); }}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm font-medium transition"
          >
            + Add Event
          </button>
        </div>
      </header>

      {/* Filter bar */}
      <div className="bg-slate-800 border-b border-slate-700 px-4 py-2 flex gap-2 overflow-x-auto">
        {eventTypes.map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-3 py-1 rounded text-xs font-medium capitalize transition whitespace-nowrap ${
              filter === type
                ? 'bg-slate-600 text-white'
                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
            }`}
            style={filter === type && type !== 'all' ? { backgroundColor: EVENT_TYPE_COLORS[type] } : {}}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
              Loading events...
            </div>
          ) : (
            <MapView
              events={filteredEvents}
              selectedEvent={selectedEvent}
              onSelectEvent={setSelectedEvent}
              eventTypeColors={EVENT_TYPE_COLORS}
            />
          )}
        </div>

        {/* Sidebar */}
        <div className="w-96 bg-slate-800 border-l border-slate-700 flex flex-col overflow-hidden">
          <EventList
            events={filteredEvents}
            selectedEvent={selectedEvent}
            onSelectEvent={setSelectedEvent}
            onEdit={(event) => { setEditingEvent(event); setShowForm(true); }}
            onDelete={handleDelete}
            eventTypeColors={EVENT_TYPE_COLORS}
          />
        </div>
      </div>

      {/* Modal form */}
      {showForm && (
        <EventForm
          event={editingEvent}
          onSaved={handleSaved}
          onClose={() => { setShowForm(false); setEditingEvent(null); }}
        />
      )}
      <Analytics />
    </div>
  );
}
