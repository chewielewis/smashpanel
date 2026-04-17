import { useState } from "react";
import type { AudioPreset } from "../../lib/storage";
import styles from "./ChannelPresets.module.css";

type Props = {
  presets: AudioPreset[];
  onApply: (p: AudioPreset) => void;
  onSave: (name: string) => void;
  onDelete: (id: string) => void;
};

export function ChannelPresets({ presets, onApply, onSave, onDelete }: Props) {
  const [saveName, setSaveName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!saveName.trim()) return;
    await onSave(saveName.trim());
    setSaveName("");
    setSaving(false);
  }

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.label}>Channel Presets</span>
        <button
          className="btn"
          style={{ fontSize: 10, padding: "2px 7px", height: 18 }}
          onClick={() => setSaving((v) => !v)}
        >
          {saving ? "Cancel" : "+ Save Current"}
        </button>
      </div>

      {saving && (
        <div className={styles.saveRow}>
          <input
            type="text"
            placeholder="Preset name"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            autoFocus
          />
          <button
            className="btn btn-primary"
            disabled={!saveName.trim()}
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      )}

      <div className={styles.presetList}>
        {presets.length === 0 && (
          <span className={styles.empty}>No presets yet — configure tracks and save</span>
        )}
        {presets.map((p) => (
          <div key={p.id} className={styles.preset}>
            <button
              className={styles.presetBtn}
              onClick={() => onApply(p)}
              title={`Apply: ${p.name}`}
            >
              {p.name}
            </button>
            <button
              className={styles.deleteBtn}
              onClick={() => onDelete(p.id)}
              title="Delete preset"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
