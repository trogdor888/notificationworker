'use client';

import React from 'react';
import { useNotificationPreferencesStore } from '../../stores/NotificationPreferencesStore';

export default function NotificationPreferences() {
  const {
    preferences,
    setEnabled,
    setTypeEnabled,
    setPosition,
    setMaxToasts,
    setAutoHide,
    snoozeFor,
    clearSnooze,
  } = useNotificationPreferencesStore();

  const isDndActive =
    preferences.snoozeUntil !== null && Date.now() < preferences.snoozeUntil;

  return (
    <div className="space-y-6">
      {/* Global toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-semibold text-white">Enable Notifications</h4>
          <p className="text-white/70 text-sm">
            Turn on/off in-app notifications (toasts).
          </p>
        </div>
        <label className="inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={preferences.enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:bg-white/40 transition"></div>
        </label>
      </div>

      {/* Do Not Disturb (Snooze) */}
      <div>
        <h4 className="text-lg font-semibold text-white">Do Not Disturb</h4>
        <p className="text-white/70 text-sm mb-3">
          Temporarily mute notifications.
          {isDndActive ? (
            <span className="ml-2 text-green-300">
              Active until {new Date(preferences.snoozeUntil as number).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          ) : null}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white" onClick={() => snoozeFor(15)}>Snooze 15m</button>
          <button className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white" onClick={() => snoozeFor(60)}>Snooze 1h</button>
          <button className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white" onClick={() => snoozeFor(240)}>Snooze 4h</button>
          <button className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white" onClick={clearSnooze}>Clear</button>
        </div>
      </div>

      {/* Per-type toggles */}
      <div>
        <h4 className="text-lg font-semibold text-white">Notification Types</h4>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          {([
            { key: 'new_card_available', label: 'New Card Available' },
            { key: 'graph_projection_updated', label: 'Graph Projection Updated' },
            { key: 'new_star_generated', label: 'New Star Generated' },
          ] as const).map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center justify-between bg-white/10 rounded px-3 py-2"
            >
              <span className="text-white">{label}</span>
              <input
                type="checkbox"
                className="w-4 h-4"
                checked={preferences.allowTypes[key]}
                onChange={(e) => setTypeEnabled(key, e.target.checked)}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Position, Max, Auto-hide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h4 className="text-lg font-semibold text-white">Position</h4>
          <select
            className="mt-2 w-full bg-white/10 text-white rounded px-2 py-2"
            value={preferences.position}
            onChange={(e) => setPosition(e.target.value as any)}
          >
            <option value="top-right">Top Right</option>
            <option value="top-left">Top Left</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
          </select>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-white">Max Concurrent</h4>
          <input
            type="number"
            min={1}
            max={10}
            className="mt-2 w-full bg-white/10 text-white rounded px-2 py-2"
            value={preferences.maxToasts}
            onChange={(e) => setMaxToasts(Number(e.target.value))}
          />
          <p className="text-white/60 text-xs mt-1">How many toasts to show at once.</p>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-white">Auto-hide Duration</h4>
          <select
            className="mt-2 w-full bg-white/10 text-white rounded px-2 py-2"
            value={preferences.autoHide}
            onChange={(e) => setAutoHide(Number(e.target.value))}
          >
            <option value={0}>Never (Persistent)</option>
            <option value={3000}>3 seconds</option>
            <option value={5000}>5 seconds</option>
            <option value={10000}>10 seconds</option>
          </select>
        </div>
      </div>
    </div>
  );
}