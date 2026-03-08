import { format } from 'date-fns';

const SOURCE_BADGE = {
  manual: { label: 'Manual', class: 'bg-slate-600' },
  'Reuters World': { label: 'Reuters', class: 'bg-orange-700' },
  'BBC World': { label: 'BBC', class: 'bg-red-700' },
  'Al Jazeera': { label: 'AJZ', class: 'bg-yellow-700' },
  'Times of Israel': { label: 'ToI', class: 'bg-blue-700' },
};

function sourceBadge(source) {
  const badge = SOURCE_BADGE[source] || { label: source?.slice(0, 8) || 'Feed', class: 'bg-slate-600' };
  return badge;
}

export default function EventList({ events, selectedEvent, onSelectEvent, onEdit, onDelete, eventTypeColors }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 border-b border-slate-700">
        <h2 className="text-slate-300 text-sm font-semibold uppercase tracking-wider">Events</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        {events.length === 0 && (
          <div className="p-6 text-center text-slate-500 text-sm">
            No events yet. Add one manually or wait for feed updates.
          </div>
        )}
        {events.map(event => {
          const color = eventTypeColors[event.event_type] || eventTypeColors.unknown;
          const isSelected = selectedEvent?.id === event.id;
          const badge = sourceBadge(event.source);

          return (
            <div
              key={event.id}
              onClick={() => onSelectEvent(isSelected ? null : event)}
              className={`px-4 py-3 border-b border-slate-700 cursor-pointer transition ${
                isSelected ? 'bg-slate-700' : 'hover:bg-slate-750'
              }`}
              style={isSelected ? { borderLeft: `3px solid ${color}` } : { borderLeft: '3px solid transparent' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded font-medium capitalize"
                      style={{ backgroundColor: color, color: 'white' }}
                    >
                      {event.event_type}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${badge.class} text-white`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-slate-200 text-sm font-medium leading-snug line-clamp-2">
                    {event.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                    {event.origin_name && <span>{event.origin_name}</span>}
                    {event.origin_name && event.target_name && <span>→</span>}
                    {event.target_name && <span>{event.target_name}</span>}
                  </div>
                  <p className="text-slate-500 text-xs mt-1">
                    {format(new Date(event.occurred_at), 'MMM d, yyyy HH:mm')}
                  </p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(event); }}
                    className="text-slate-500 hover:text-slate-300 text-xs transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(event.id); }}
                    className="text-slate-500 hover:text-red-400 text-xs transition"
                  >
                    Del
                  </button>
                  {event.source_url && (
                    <a
                      href={event.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="text-slate-500 hover:text-blue-400 text-xs transition"
                    >
                      Link
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
