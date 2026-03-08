import { useState } from 'react';
import { createEvent, updateEvent } from '../api';

const EVENT_TYPES = ['launch', 'impact', 'intercept', 'airstrike', 'drone', 'unknown'];

const defaultForm = {
  title: '',
  description: '',
  event_type: 'unknown',
  origin_name: '',
  origin_lat: '',
  origin_lng: '',
  target_name: '',
  target_lat: '',
  target_lng: '',
  source: 'manual',
  source_url: '',
  occurred_at: new Date().toISOString().slice(0, 16)
};

export default function EventForm({ event, onSaved, onClose }) {
  const [form, setForm] = useState(event ? {
    ...event,
    occurred_at: event.occurred_at?.slice(0, 16)
  } : defaultForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.occurred_at) {
      setError('Title and date are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        origin_lat: form.origin_lat ? parseFloat(form.origin_lat) : null,
        origin_lng: form.origin_lng ? parseFloat(form.origin_lng) : null,
        target_lat: form.target_lat ? parseFloat(form.target_lat) : null,
        target_lng: form.target_lng ? parseFloat(form.target_lng) : null,
        occurred_at: new Date(form.occurred_at).toISOString()
      };
      const saved = event
        ? await updateEvent(event.id, payload)
        : await createEvent(payload);
      onSaved(saved);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold">{event ? 'Edit Event' : 'Add New Event'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-900/50 text-red-300 px-4 py-2 rounded text-sm">{error}</div>}

          <div>
            <label className="block text-slate-400 text-xs mb-1">Title *</label>
            <input
              value={form.title}
              onChange={set('title')}
              className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
              placeholder="e.g. Ballistic missile fired from western Iran"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-xs mb-1">Event Type</label>
              <select
                value={form.event_type}
                onChange={set('event_type')}
                className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
              >
                {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1">Date & Time *</label>
              <input
                type="datetime-local"
                value={form.occurred_at}
                onChange={set('occurred_at')}
                className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-xs mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={3}
              className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400 resize-none"
              placeholder="Additional details..."
            />
          </div>

          <div className="border-t border-slate-700 pt-4">
            <p className="text-slate-400 text-xs mb-3 uppercase tracking-wider">Origin</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Location Name</label>
                <input value={form.origin_name} onChange={set('origin_name')}
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="e.g. Tehran" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Latitude</label>
                <input value={form.origin_lat} onChange={set('origin_lat')} type="number" step="any"
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="35.6892" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Longitude</label>
                <input value={form.origin_lng} onChange={set('origin_lng')} type="number" step="any"
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="51.3890" />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-4">
            <p className="text-slate-400 text-xs mb-3 uppercase tracking-wider">Target</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Location Name</label>
                <input value={form.target_name} onChange={set('target_name')}
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="e.g. Tel Aviv" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Latitude</label>
                <input value={form.target_lat} onChange={set('target_lat')} type="number" step="any"
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="32.0853" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Longitude</label>
                <input value={form.target_lng} onChange={set('target_lng')} type="number" step="any"
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="34.7818" />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-4">
            <p className="text-slate-400 text-xs mb-3 uppercase tracking-wider">Source</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Source Name</label>
                <input value={form.source} onChange={set('source')}
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="manual" />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Source URL</label>
                <input value={form.source_url} onChange={set('source_url')}
                  className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-slate-400"
                  placeholder="https://..." />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2 rounded font-medium text-sm transition"
            >
              {saving ? 'Saving...' : event ? 'Update Event' : 'Add Event'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded font-medium text-sm transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
