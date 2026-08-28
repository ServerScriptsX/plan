import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TrackSelector = ({ tracks, selectedTrackId, onSelectTrack }) => {
  if (!tracks || Object.keys(tracks).length === 0) {
    return (
      <div className="track-selector-loading" aria-live="polite">
        Loading circuit presets...
      </div>
    );
  }

  const trackEntries = Object.entries(tracks);
  const selectedCardRef = useRef(null);
  const selectedIndex = Math.max(0, trackEntries.findIndex(([trackId]) => trackId === selectedTrackId));

  useEffect(() => {
    selectedCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [selectedTrackId]);

  const changeTrack = (direction) => {
    const nextIndex = (selectedIndex + direction + trackEntries.length) % trackEntries.length;
    onSelectTrack(trackEntries[nextIndex][0]);
  };

  return (
    <div className="track-selector-carousel">
      <button
        type="button"
        className="track-nav-button"
        aria-label="Select previous track"
        title="Previous track"
        onClick={() => changeTrack(-1)}
      >
        <ChevronLeft size={20} />
      </button>
      <div className="track-selector-grid">
        {trackEntries.map(([trackId, trackData]) => (
          <div
            key={trackId}
            className={`track-card ${selectedTrackId === trackId ? 'active' : ''}`}
            ref={selectedTrackId === trackId ? selectedCardRef : null}
            role="button"
            tabIndex={0}
            onClick={() => onSelectTrack(trackId)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') onSelectTrack(trackId);
            }}
          >
            <div className="track-name">{trackData.name}</div>
            <div className="track-stat">
              <span>Laps:</span>
              <span>{trackData.num_laps}</span>
            </div>
            <div className="track-stat">
              <span>Base Lap:</span>
              <span>{trackData.base_lap_time}s</span>
            </div>
            <div className="track-stat">
              <span>Pit Loss:</span>
              <span>{trackData.pit_stop_time_loss}s</span>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="track-nav-button"
        aria-label="Select next track"
        title="Next track"
        onClick={() => changeTrack(1)}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

export default TrackSelector;
