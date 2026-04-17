import type { TrackState } from "./Audio";
import styles from "./TrackRow.module.css";

type Props = {
  track: TrackState;
  onToggleMute: () => void;
  onToggleSolo: () => void;
};

export function TrackRow({ track, onToggleMute, onToggleSolo }: Props) {
  return (
    <div className={styles.row}>
      <span className={`${styles.name} ellipsis`}>{track.name || `A${track.index + 1}`}</span>
      <button
        className={`${styles.btn} ${track.muted ? styles.muteOn : ""}`}
        onClick={onToggleMute}
        title={track.muted ? "Unmute" : "Mute"}
        aria-pressed={track.muted}
      >
        M
      </button>
      <button
        className={`${styles.btn} ${track.solo ? styles.soloOn : ""}`}
        onClick={onToggleSolo}
        title={track.solo ? "Unsolo" : "Solo"}
        aria-pressed={track.solo}
      >
        S
      </button>
    </div>
  );
}
