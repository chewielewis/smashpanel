// UXP Premiere Pro DOM API wrappers
// Typed, testable — nothing else imports `require("premierepro")` directly.

declare const require: (id: string) => unknown;

// All types are `any` — runtime UXP objects, not bundled
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PPApplication = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PPProject = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PPSequence = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PPTrack = any;

function _ppro(): { Application: { getInstance(): PPApplication } } {
  return require("premierepro") as { Application: { getInstance(): PPApplication } };
}

export function getApp(): PPApplication {
  return _ppro().Application.getInstance();
}

export function getProject(): PPProject | null {
  return getApp().activeProject ?? null;
}

export function getActiveSequence(): PPSequence | null {
  return getProject()?.activeSequence ?? null;
}

export type TrackInfo = {
  index: number;
  name: string;
  id: string;
  mediaType: "video" | "audio" | "unknown";
  muted: boolean;
  solo: boolean;
};

export function getAudioTracks(): TrackInfo[] {
  const seq = getActiveSequence();
  if (!seq) return [];

  const tracks: TrackInfo[] = [];
  const col = seq.audioTracks;
  for (let i = 0; i < col.numTracks; i++) {
    const t = col[i] as PPTrack;
    tracks.push({
      index: i,
      name: t.name,
      id: t.id,
      mediaType: "audio",
      muted: t.isMuted(),
      solo: t.isSolo(),
    });
  }
  return tracks;
}

export function setTrackMute(trackIndex: number, mute: boolean): void {
  const seq = getActiveSequence();
  if (!seq) throw new Error("No active sequence");
  const track = seq.audioTracks[trackIndex] as PPTrack;
  track.setMute(mute);
}

export function setTrackSolo(trackIndex: number, solo: boolean): void {
  const seq = getActiveSequence();
  if (!seq) throw new Error("No active sequence");
  const track = seq.audioTracks[trackIndex] as PPTrack;
  track.setSolo(solo);
}

export type ProjectInfo = {
  documentID: string;
  name: string;
  path: string;
  activeSequenceName: string | null;
};

export function getProjectInfo(): ProjectInfo | null {
  const proj = getProject();
  if (!proj) return null;
  return {
    documentID: proj.documentID,
    name: proj.name,
    path: proj.path,
    activeSequenceName: proj.activeSequence?.name ?? null,
  };
}

export function isAvailable(): boolean {
  try {
    getApp();
    return true;
  } catch {
    return false;
  }
}
