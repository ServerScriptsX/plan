import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Gauge, Map, RefreshCw } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function TrackTrace({ points, driverColor }) {
  const bounds = useMemo(() => {
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const padding = 45;
    const scale = Math.min((1000 - padding * 2) / (maxX - minX), (600 - padding * 2) / (maxY - minY));
    return { minX, minY, maxY, scale, padding };
  }, [points]);

  const trace = points.map(point => {
    const x = bounds.padding + (point.x - bounds.minX) * bounds.scale;
    const y = 600 - bounds.padding - (point.y - bounds.minY) * bounds.scale;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const start = trace.split(' ')[0].split(',');
  const finish = trace.split(' ').at(-1).split(',');

  return (
    <div className="telemetry-track-wrap">
      <svg className="telemetry-track" viewBox="0 0 1000 600" role="img" aria-label="Fastest lap circuit position trace">
        <polyline points={trace} fill="none" stroke="rgba(225,6,0,0.18)" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={trace} fill="none" stroke="#f1f5f9" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={trace} fill="none" stroke={driverColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={start[0]} cy={start[1]} r="10" fill="#22c55e" stroke="#090b10" strokeWidth="4" />
        <circle cx={finish[0]} cy={finish[1]} r="10" fill="#f8fafc" stroke="#090b10" strokeWidth="4" />
        <text x={Number(start[0]) + 16} y={Number(start[1]) - 12} fill="#22c55e" fontSize="20" fontWeight="700">START</text>
        <text x={Number(finish[0]) + 16} y={Number(finish[1]) + 28} fill="#f8fafc" fontSize="20" fontWeight="700">FINISH</text>
      </svg>
    </div>
  );
}

function SpeedTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const sample = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-title">Distance {sample.distance} m</div>
      <div className="tooltip-row" style={{ color: '#06b6d4' }}>
        <span>Speed</span><span>{sample.speed} km/h</span>
      </div>
    </div>
  );
}

export default function FastF1Telemetry({ API_BASE, trackId, driverId }) {
  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadTelemetry = async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({ track_id: trackId, driver_id: driverId || 'ver', year: '2023' });
      const response = await fetch(`${API_BASE}/fastf1/track-position?${query}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'FastF1 telemetry unavailable');
      setTelemetry(data);
    } catch (err) {
      setTelemetry(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTelemetry(); }, [trackId, driverId]);

  if (loading) {
    return <div className="card telemetry-empty"><RefreshCw className="telemetry-spin" size={20} /> Loading FastF1 telemetry...</div>;
  }

  if (error) {
    return <div className="card telemetry-empty"><Activity size={20} /> {error}</div>;
  }

  if (!telemetry?.points?.length) return null;

  return (
    <div className="telemetry-grid">
      <div className="card telemetry-card">
        <div className="card-title"><Map size={18} /> Circuit Position Trace</div>
        <div className="telemetry-meta">
          <span style={{ color: telemetry.driver_color }}>{telemetry.driver_name} ({telemetry.driver})</span><span>{telemetry.team_name}</span><span>{telemetry.grand_prix} GP</span><span>Lap {telemetry.lap}</span><span>{telemetry.lap_time_seconds}s fastest lap</span>
        </div>
        <TrackTrace points={telemetry.points} driverColor={telemetry.driver_color} />
        <div className="telemetry-legend"><span><i className="legend-dot start-dot" />Start</span><span><i className="legend-dot finish-dot" />Finish</span><span><i className="legend-dot" style={{ background: telemetry.driver_color }} />{telemetry.team_name}</span><span>Source: {telemetry.source}</span></div>
      </div>
      <div className="card telemetry-card">
        <div className="card-title"><Gauge size={18} /> Speed Along Lap</div>
        <div className="telemetry-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={telemetry.points} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
              <XAxis dataKey="distance" type="number" domain={['dataMin', 'dataMax']} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={value => `${(value / 1000).toFixed(1)}k`} label={{ value: 'Distance (m)', position: 'insideBottom', offset: -10, fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} width={42} label={{ value: 'km/h', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip content={<SpeedTooltip />} />
              <Line type="monotone" dataKey="speed" stroke={telemetry.compound_color} strokeWidth={2} dot={false} name={`${telemetry.compound} speed`} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card telemetry-card telemetry-image-card">
        <div className="card-title"><Activity size={18} /> FastF1 Plot Export</div>
        <div className="telemetry-image-meta">
          <span style={{ color: telemetry.driver_color }}>{telemetry.driver_name}</span>
          <span>{telemetry.team_name}</span>
          <span style={{ color: telemetry.compound_color }}>{telemetry.compound.toUpperCase()} compound</span>
        </div>
        <img className="telemetry-image" src={`data:image/png;base64,${telemetry.plot_png_base64}`} alt={`FastF1 plot for ${telemetry.driver_name} at ${telemetry.grand_prix}`} />
      </div>
    </div>
  );
}
