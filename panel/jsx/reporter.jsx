// Project reporter — scans bins, sequences, clips and returns a JSON tree
// ES3 compatible

function scanProject() {
  try {
    var proj = SP.getProject();
    var result = {
      projectId: proj.documentID || (proj.name + "_" + new Date().getTime()),
      projectName: proj.name,
      projectPath: proj.path,
      scannedAt: new Date().toISOString(),
      sequences: [],
      bins: []
    };

    // Scan sequences
    for (var si = 0; si < proj.sequences.numSequences; si++) {
      var seq = proj.sequences[si];
      var seqData = {
        id: seq.sequenceID,
        name: seq.name,
        durationSeconds: SP.toSeconds(seq.end),
        timecode: SP.formatTimecode(SP.toSeconds(seq.end)),
        videoTrackCount: seq.videoTracks.numTracks,
        audioTrackCount: seq.audioTracks.numTracks,
        clipCount: 0,
        markers: []
      };

      // Count clips across all tracks
      for (var vi = 0; vi < seq.videoTracks.numTracks; vi++) {
        seqData.clipCount += seq.videoTracks[vi].clips.numItems;
      }
      for (var ai = 0; ai < seq.audioTracks.numTracks; ai++) {
        seqData.clipCount += seq.audioTracks[ai].clips.numItems;
      }

      // Collect sequence markers
      try {
        var markers = seq.markers;
        if (markers) {
          var m = markers.getFirstMarker();
          while (m) {
            seqData.markers.push({
              name: m.name,
              comment: m.comments || "",
              timeSeconds: SP.toSeconds(m.start),
              type: m.type
            });
            m = markers.getNextMarker(m);
          }
        }
      } catch(me) { /* markers API varies by version */ }

      result.sequences.push(seqData);
    }

    // Scan bin tree (recursive, limited to depth 6)
    function scanBin(item, depth) {
      if (depth > 6) return null;
      var node = {
        name: item.name,
        nodeId: item.nodeId,
        type: item.type, // 2=bin, 1=clip, 4=file
        children: [],
        clipCount: 0
      };
      if (item.type === 2 && item.children) { // bin
        for (var ci = 0; ci < item.children.numItems; ci++) {
          var child = scanBin(item.children[ci], depth + 1);
          if (child) {
            node.children.push(child);
            if (child.type !== 2) node.clipCount++;
            else node.clipCount += child.clipCount;
          }
        }
      } else if (item.type === 1 || item.type === 4) {
        node.clipCount = 1;
        try { node.mediaPath = item.getMediaPath(); } catch(e) {}
      }
      return node;
    }

    result.bins = scanBin(proj.rootItem, 0).children || [];

    return SP.safeStringify({ ok: true, data: result });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}

function duplicateSequence(sequenceName) {
  try {
    var proj = SP.getProject();
    var targetSeq = null;
    for (var i = 0; i < proj.sequences.numSequences; i++) {
      if (proj.sequences[i].name === sequenceName) {
        targetSeq = proj.sequences[i];
        break;
      }
    }
    if (!targetSeq) throw new Error("Sequence not found: " + sequenceName);
    var dupe = targetSeq.duplicate();
    return SP.safeStringify({ ok: true, newName: dupe.name });
  } catch(e) {
    return SP.safeStringify({ ok: false, error: e.toString() });
  }
}
