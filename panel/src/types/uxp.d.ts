// UXP runtime module declarations
// These modules are provided by the UXP runtime — not bundled

declare module "uxp" {
  const storage: {
    localFileSystem: {
      getDataFolder(): Promise<UXPFolder>;
      getPluginFolder(): Promise<UXPFolder>;
    };
    secureStorage: {
      setItem(key: string, value: string): Promise<void>;
      getItem(key: string): Promise<string | null>;
      removeItem(key: string): Promise<void>;
    };
  };

  interface UXPFolder {
    getEntry(name: string): Promise<UXPEntry | null>;
    createFile(name: string, options?: { overwrite?: boolean }): Promise<UXPFile>;
    createFolder(name: string): Promise<UXPFolder>;
    getEntries(): Promise<UXPEntry[]>;
  }

  interface UXPEntry {
    name: string;
    isFile: boolean;
    isFolder: boolean;
    delete(): Promise<void>;
  }

  interface UXPFile extends UXPEntry {
    read(options?: { format?: "utf8" | "binary" }): Promise<string | ArrayBuffer>;
    write(data: string | ArrayBuffer, options?: { format?: "utf8" | "binary" }): Promise<void>;
  }

  export { storage, UXPFolder, UXPEntry, UXPFile };
}

declare module "premierepro" {
  const Application: {
    getInstance(): PPApplication;
  };

  interface PPApplication {
    activeProject: PPProject | null;
    projects: PPProject[];
    version: string;
    path: string;
    evalScript?(code: string): Promise<string>;
    executeScript?(code: string): Promise<string>;
  }

  interface PPProject {
    documentID: string;
    name: string;
    path: string;
    activeSequence: PPSequence | null;
    sequences: PPSequenceCollection;
    rootItem: PPProjectItem;
    save(): void;
    close(): void;
  }

  interface PPSequence {
    sequenceID: string;
    name: string;
    videoTracks: PPTrackCollection;
    audioTracks: PPTrackCollection;
    end: PPTime;
    duplicate(): PPSequence;
  }

  interface PPTrackCollection {
    numTracks: number;
    [index: number]: PPTrack;
  }

  interface PPTrack {
    name: string;
    id: string;
    isMuted(): boolean;
    isSolo(): boolean;
    setMute(mute: boolean): void;
    setSolo(solo: boolean): void;
    clips: PPClipCollection;
    mediaType: string;
  }

  interface PPClipCollection {
    numItems: number;
    [index: number]: PPClip;
  }

  interface PPClip {
    name: string;
    start: PPTime;
    end: PPTime;
    duration: PPTime;
    projectItem: PPProjectItem;
  }

  interface PPTime {
    ticks: string;
    seconds: number;
  }

  interface PPProjectItem {
    name: string;
    type: number;
    nodeId: string;
    children: PPProjectItemCollection;
    treePath: string;
    getMediaPath(): string;
    setColorLabel(label: number): void;
  }

  interface PPProjectItemCollection {
    numItems: number;
    [index: number]: PPProjectItem;
  }

  interface PPSequenceCollection {
    numSequences: number;
    [index: number]: PPSequence;
  }

  export {
    Application,
    PPApplication,
    PPProject,
    PPSequence,
    PPTrack,
    PPTrackCollection,
    PPClip,
    PPClipCollection,
    PPTime,
    PPProjectItem,
    PPProjectItemCollection,
    PPSequenceCollection,
  };
}
