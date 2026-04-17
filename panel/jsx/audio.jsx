// Audio track manipulation — called by the Audio feature via the ExtendScript bridge
// ES3 compatible

// runtime.jsx must be eval'd first (or included via evalJSX chain)

function getAudioTrackStates() {
  try {
    var seq = SP.getSequence();
    var tracks = [];
    for (var i = 0; i < seq.audioTracks.numTracks; i++) {
      var t = seq.audioTracks[i];
      tracks.push({
        index: i,
        name: t.name,
        muted: t.isMuted(),
        solo: t.isSolo()
      });
    }
    return SP.safeStringify({ ok: true, tracks: tracks, sequenceName: seq.name });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function setTrackMute(trackIndex, muted) {
  try {
    var seq = SP.getSequence();
    seq.audioTracks[trackIndex].setMute(muted);
    return SP.safeStringify({ ok: true });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function setTrackSolo(trackIndex, solo) {
  try {
    var seq = SP.getSequence();
    seq.audioTracks[trackIndex].setSolo(solo);
    return SP.safeStringify({ ok: true });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function muteAllTracks() {
  try {
    var seq = SP.getSequence();
    for (var i = 0; i < seq.audioTracks.numTracks; i++) {
      seq.audioTracks[i].setMute(true);
    }
    return SP.safeStringify({ ok: true });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function unmuteAllTracks() {
  try {
    var seq = SP.getSequence();
    for (var i = 0; i < seq.audioTracks.numTracks; i++) {
      seq.audioTracks[i].setMute(false);
    }
    return SP.safeStringify({ ok: true });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function clearAllSolo() {
  try {
    var seq = SP.getSequence();
    for (var i = 0; i < seq.audioTracks.numTracks; i++) {
      seq.audioTracks[i].setSolo(false);
    }
    return SP.safeStringify({ ok: true });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function applyAudioPreset(presetJSON) {
  // presetJSON: array of {name, muted, solo} matched by index
  try {
    var seq = SP.getSequence();
    var preset = eval("(" + presetJSON + ")");
    for (var i = 0; i < seq.audioTracks.numTracks && i < preset.length; i++) {
      seq.audioTracks[i].setMute(preset[i].muted);
      seq.audioTracks[i].setSolo(preset[i].solo);
    }
    return SP.safeStringify({ ok: true });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}
