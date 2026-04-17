import { useState, useEffect, useCallback } from "react";
import { TrackRow } from "./TrackRow";
import { ChannelPresets } from "./ChannelPresets";
import { evalJSX } from "../../lib/extendscript";
import { loadSettings, saveSettings } from "../../lib/storage";
import type { AudioPreset } from "../../lib/storage";
import styles from "./Audio.module.css";

export type TrackState = {
  index: number;
  name: string;
  muted: boolean;
  solo: boolean;
};

type JSXResponse = {
  ok: boolean;
  tracks?: TrackState[];
  sequenceName?: string;
  error?: string;
};

export function Audio() {
  const [tracks, setTracks] = useState<TrackState[]>([]);
  const [sequenceName, setSequenceName] = useState<string | null>(null);
  const [presets, setPresets] = useState<AudioPreset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadTracks = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await evalJSX("audio.jsx", "getAudioTrackStates()");
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    try {
      const data = JSON.parse(result.output) as JSXResponse;
      if (!data.ok) { setError(data.error ?? "Unknown error"); return; }
      setTracks(data.tracks ?? []);
      setSequenceName(data.sequenceName ?? null);
    } catch {
      setError("Failed to parse track data");
    }
  }, []);

  useEffect(() => {
    loadTracks();
    loadSettings().then((s) => setPresets(s.audioPresets));
  }, [loadTracks]);

  async function toggleMute(index: number) {
    const track = tracks[index];
    const next = !track.muted;
    setTracks((prev) => prev.map((t) => (t.index === index ? { ...t, muted: next } : t)));
    const result = await evalJSX("audio.jsx", `setTrackMute(${index}, ${next})`);
    if (result.error) { setError(result.error); loadTracks(); }
  }

  async function toggleSolo(index: number) {
    const track = tracks[index];
    const next = !track.solo;
    setTracks((prev) => prev.map((t) => (t.index === index ? { ...t, solo: next } : t)));
    const result = await evalJSX("audio.jsx", `setTrackSolo(${index}, ${next})`);
    if (result.error) { setError(result.error); loadTracks(); }
  }

  async function muteAll() {
    setTracks((prev) => prev.map((t) => ({ ...t, muted: true })));
    await evalJSX("audio.jsx", "muteAllTracks()");
  }

  async function unmuteAll() {
    setTracks((prev) => prev.map((t) => ({ ...t, muted: false })));
    await evalJSX("audio.jsx", "unmuteAllTracks()");
  }

  async function clearSolo() {
    setTracks((prev) => prev.map((t) => ({ ...t, solo: false })));
    await evalJSX("audio.jsx", "clearAllSolo()");
  }

  async function applyPreset(preset: AudioPreset) {
    const next = tracks.map((t, i) => {
      const p = preset.tracks[i];
      return p ? { ...t, muted: p.muted, solo: p.solo } : t;
    });
    setTracks(next);
    const json = JSON.stringify(preset.tracks);
    await evalJSX("audio.jsx", `applyAudioPreset('${json.replace(/'/g, "\\'")}')`);
  }

  async function savePreset(name: string) {
    const preset: AudioPreset = {
      id: `preset-${Date.now()}`,
      name,
      tracks: tracks.map((t) => ({ name: t.name, muted: t.muted, solo: t.solo })),
    };
    const settings = await loadSettings();
    const updated = [...settings.audioPresets, preset];
    await saveSettings({ ...settings, audioPresets: updated });
    setPresets(updated);
  }

  async function deletePreset(id: string) {
    const settings = await loadSettings();
    const updated = settings.audioPresets.filter((p) => p.id !== id);
    await saveSettings({ ...settings, audioPresets: updated });
    setPresets(updated);
  }

  return (
    <div className={styles.layout}>
      <div className={styles.header}>
        <div className={styles.seqName}>
          {sequenceName ? (
            <>
              <span className={styles.seqLabel}>Sequence</span>
              <span className={styles.seqValue}>{sequenceName}</span>
            </>
          ) : (
            <span className="text-3">No active sequence</span>
          )}
        </div>
        <div className={styles.headerActions}>
          <button className="btn" onClick={loadTracks} disabled={loading}>
            {loading ? "…" : "↻ Refresh"}
          </button>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.trackGrid}>
        <div className={styles.colHeaders}>
          <span className={styles.colTrack}>Track</span>
          <span className={styles.colMute}>M</span>
          <span className={styles.colSolo}>S</span>
        </div>

        {tracks.length === 0 && !loading && !error && (
          <p className={styles.empty}>Open a sequence and click Refresh</p>
        )}

        {tracks.map((t) => (
          <TrackRow
            key={t.index}
            track={t}
            onToggleMute={() => toggleMute(t.index)}
            onToggleSolo={() => toggleSolo(t.index)}
          />
        ))}
      </div>

      {tracks.length > 0 && (
        <div className={styles.bulkActions}>
          <button className="btn" onClick={muteAll}>Mute All</button>
          <button className="btn" onClick={unmuteAll}>Unmute All</button>
          <button className="btn" onClick={clearSolo}>Clear Solo</button>
        </div>
      )}

      <ChannelPresets
        presets={presets}
        onApply={applyPreset}
        onSave={savePreset}
        onDelete={deletePreset}
      />
    </div>
  );
}
