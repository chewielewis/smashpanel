import type { Snippet } from "./types";

export const BUILTIN_SNIPPETS: Snippet[] = [
  // ── Basic Operations ──────────────────────────────────────────────────────
  {
    id: "b-get-project",
    name: "Get Active Project",
    category: "Basic Operations",
    isBuiltin: true,
    body: `var project = app.project;\n$.writeln(project.name);`,
  },
  {
    id: "b-get-sequence",
    name: "Get Active Sequence",
    category: "Basic Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nif (seq) {\n  $.writeln(seq.name);\n} else {\n  $.writeln("No active sequence");\n}`,
  },
  {
    id: "b-project-name",
    name: "Get Project Name",
    category: "Basic Operations",
    isBuiltin: true,
    body: `$.writeln(app.project.name);`,
  },
  {
    id: "b-project-path",
    name: "Get Project Path",
    category: "Basic Operations",
    isBuiltin: true,
    body: `$.writeln(app.project.path);`,
  },
  {
    id: "b-list-sequences",
    name: "List All Sequences",
    category: "Basic Operations",
    isBuiltin: true,
    body: `var seqs = app.project.sequences;\nfor (var i = 0; i < seqs.numSequences; i++) {\n  $.writeln(i + ": " + seqs[i].name);\n}`,
  },

  // ── Sequence Operations ───────────────────────────────────────────────────
  {
    id: "b-seq-settings",
    name: "Get Sequence Settings",
    category: "Sequence Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar s = seq.getSettings();\n$.writeln("Width:  " + s.videoFrameWidth);\n$.writeln("Height: " + s.videoFrameHeight);\n$.writeln("FPS:    " + s.videoFrameRate.seconds);\n$.writeln("Duration: " + seq.end.seconds + "s");`,
  },
  {
    id: "b-seq-inout",
    name: "Get Sequence In/Out",
    category: "Sequence Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\n$.writeln("In:  " + seq.getInPoint());\n$.writeln("Out: " + seq.getOutPoint());`,
  },
  {
    id: "b-seq-set-inout",
    name: "Set Sequence In/Out",
    category: "Sequence Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nseq.setInPoint(5.0);\nseq.setOutPoint(30.0);\n$.writeln("In=5s Out=30s set");`,
  },
  {
    id: "b-seq-cti",
    name: "Get CTI Position",
    category: "Sequence Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar pos = seq.getPlayerPosition();\n$.writeln("Ticks:   " + pos.ticks);\n$.writeln("Seconds: " + pos.seconds);`,
  },
  {
    id: "b-seq-set-cti",
    name: "Set CTI Position",
    category: "Sequence Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar t = new Time();\nt.seconds = 10.0;\nseq.setPlayerPosition(t.ticks);\n$.writeln("Playhead moved to 10s");`,
  },
  {
    id: "b-seq-duplicate",
    name: "Duplicate Active Sequence",
    category: "Sequence Operations",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar dupe = seq.duplicate();\n$.writeln("Created: " + dupe.name);`,
  },

  // ── Timeline / Tracks ────────────────────────────────────────────────────
  {
    id: "b-tracks-video",
    name: "Get All Video Tracks",
    category: "Timeline/Tracks",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nfor (var i = 0; i < seq.videoTracks.numTracks; i++) {\n  var t = seq.videoTracks[i];\n  $.writeln(i + ": " + t.name + " | clips: " + t.clips.numItems + " | muted: " + t.isMuted());\n}`,
  },
  {
    id: "b-tracks-audio",
    name: "Get All Audio Tracks",
    category: "Timeline/Tracks",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nfor (var i = 0; i < seq.audioTracks.numTracks; i++) {\n  var t = seq.audioTracks[i];\n  $.writeln(i + ": " + t.name + " | clips: " + t.clips.numItems + " | muted: " + t.isMuted() + " | solo: " + t.isSolo());\n}`,
  },
  {
    id: "b-mute-all-audio",
    name: "Mute All Audio Tracks",
    category: "Timeline/Tracks",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nfor (var i = 0; i < seq.audioTracks.numTracks; i++) {\n  seq.audioTracks[i].setMute(true);\n}\n$.writeln("All audio tracks muted");`,
  },
  {
    id: "b-unmute-all-audio",
    name: "Unmute All Audio Tracks",
    category: "Timeline/Tracks",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nfor (var i = 0; i < seq.audioTracks.numTracks; i++) {\n  seq.audioTracks[i].setMute(false);\n}\n$.writeln("All audio tracks unmuted");`,
  },
  {
    id: "b-clips-on-track",
    name: "List Clips on First Video Track",
    category: "Timeline/Tracks",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar track = seq.videoTracks[0];\nfor (var i = 0; i < track.clips.numItems; i++) {\n  var c = track.clips[i];\n  $.writeln(c.name + " | start: " + c.start.seconds.toFixed(2) + "s | dur: " + c.duration.seconds.toFixed(2) + "s");\n}`,
  },

  // ── Project Items ────────────────────────────────────────────────────────
  {
    id: "b-list-items",
    name: "List All Project Items",
    category: "Project Items",
    isBuiltin: true,
    body: `function list(item, depth) {\n  var indent = "";\n  for (var i = 0; i < depth; i++) indent += "  ";\n  $.writeln(indent + item.name + " [" + item.type + "]");\n  if (item.type === 2 && item.children) {\n    for (var j = 0; j < item.children.numItems; j++) list(item.children[j], depth + 1);\n  }\n}\nlist(app.project.rootItem, 0);`,
  },
  {
    id: "b-create-bin",
    name: "Create New Bin",
    category: "Project Items",
    isBuiltin: true,
    body: `var bin = app.project.rootItem.createBin("New Bin");\n$.writeln("Created: " + bin.name);`,
  },
  {
    id: "b-item-media-path",
    name: "Get Media Path of First Item",
    category: "Project Items",
    isBuiltin: true,
    body: `var root = app.project.rootItem;\nif (root.children.numItems > 0) {\n  var item = root.children[0];\n  $.writeln(item.name + ": " + item.getMediaPath());\n}`,
  },
  {
    id: "b-color-label",
    name: "Set Color Label on Item",
    category: "Project Items",
    isBuiltin: true,
    body: `// Labels: 0=No Color, 1=Violet, 2=Iris, 3=Caribbean, 4=Lavender,\n// 5=Cerulean, 6=Forest, 7=Rose, 8=Mango\nvar item = app.project.rootItem.children[0];\nitem.setColorLabel(8); // Mango\n$.writeln("Label set on: " + item.name);`,
  },

  // ── Markers ───────────────────────────────────────────────────────────────
  {
    id: "b-get-markers",
    name: "Get All Sequence Markers",
    category: "Markers",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar markers = seq.markers;\nvar m = markers.getFirstMarker();\nwhile (m) {\n  $.writeln(m.name + " @ " + m.start.seconds.toFixed(2) + "s | " + m.type);\n  m = markers.getNextMarker(m);\n}`,
  },
  {
    id: "b-add-marker",
    name: "Create Sequence Marker",
    category: "Markers",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar t = new Time();\nt.seconds = 10.0;\nvar m = seq.markers.createMarker(t.ticks);\nm.name = "SmashPanel Marker";\nm.comments = "Added by SmashPanel";\n$.writeln("Marker added at 10s");`,
  },
  {
    id: "b-delete-markers",
    name: "Delete All Sequence Markers",
    category: "Markers",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar markers = seq.markers;\nvar m = markers.getFirstMarker();\nvar count = 0;\nwhile (m) {\n  var next = markers.getNextMarker(m);\n  markers.deleteMarker(m);\n  count++;\n  m = next;\n}\n$.writeln("Deleted " + count + " markers");`,
  },

  // ── Source Monitor ────────────────────────────────────────────────────────
  {
    id: "b-open-in-source",
    name: "Open Clip in Source Monitor",
    category: "Source Monitor",
    isBuiltin: true,
    body: `var item = app.project.rootItem.children[0];\napp.sourceMonitor.openProjectItem(item);\n$.writeln("Opened: " + item.name);`,
  },
  {
    id: "b-source-position",
    name: "Get Source Monitor Position",
    category: "Source Monitor",
    isBuiltin: true,
    body: `var pos = app.sourceMonitor.getPosition();\n$.writeln("Ticks: " + pos.ticks + "\\nSeconds: " + pos.seconds);`,
  },

  // ── Application Info ──────────────────────────────────────────────────────
  {
    id: "b-app-version",
    name: "Get Premiere Version",
    category: "Application Info",
    isBuiltin: true,
    body: `$.writeln("Version: " + app.version);\n$.writeln("Build:   " + app.build);\n$.writeln("Path:    " + app.path);`,
  },
  {
    id: "b-app-paths",
    name: "Get Application Paths",
    category: "Application Info",
    isBuiltin: true,
    body: `$.writeln("Prefs: " + app.getPreferencePath());\n$.writeln("Docs:  " + app.getDocumentationPath());`,
  },
  {
    id: "b-workspaces",
    name: "Get Available Workspaces",
    category: "Application Info",
    isBuiltin: true,
    body: `var ws = app.workspaces;\nfor (var i = 0; i < ws.numWorkspaces; i++) {\n  $.writeln(i + ": " + ws[i].name);\n}`,
  },

  // ── Media Encoder ──────────────────────────────────────────────────────────
  {
    id: "b-ame-encode",
    name: "Send Sequence to AME",
    category: "Media Encoder",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\napp.encoder.encodeSequence(\n  seq,\n  "/tmp/export.mp4",\n  "/path/to/preset.epr",\n  app.encoder.ENCODE_ENTIRE,\n  false\n);\n$.writeln("Queued in AME");`,
  },
  {
    id: "b-ame-launch",
    name: "Launch Media Encoder",
    category: "Media Encoder",
    isBuiltin: true,
    body: `app.encoder.launchEncoder();\n$.writeln("Media Encoder launched");`,
  },

  // ── Advanced ─────────────────────────────────────────────────────────────
  {
    id: "b-export-aaf",
    name: "Export AAF",
    category: "Advanced",
    isBuiltin: true,
    body: `var seq = app.project.activeSequence;\nvar exportPath = "/tmp/" + seq.name + ".aaf";\nseq.exportAsAAF(\n  exportPath,   // path\n  true,          // save copy\n  true,          // embed audio\n  false,         // embed video\n  48000,         // sample rate\n  16             // bit depth\n);\n$.writeln("AAF exported: " + exportPath);`,
  },
  {
    id: "b-safe-op",
    name: "Safe Sequence Operation",
    category: "Advanced",
    isBuiltin: true,
    body: `try {\n  var seq = app.project.activeSequence;\n  if (!seq) throw new Error("No active sequence");\n  $.writeln("Sequence: " + seq.name);\n  $.writeln("Tracks: " + seq.audioTracks.numTracks + " audio, " + seq.videoTracks.numTracks + " video");\n} catch(e) {\n  $.writeln("Error: " + e.toString());\n}`,
  },

  // ── Utilities ─────────────────────────────────────────────────────────────
  {
    id: "b-time-convert",
    name: "Time Conversion Utility",
    category: "Utilities",
    isBuiltin: true,
    body: `// Convert seconds to timecode and ticks\nvar seconds = 125.5;\nvar t = new Time();\nt.seconds = seconds;\n$.writeln("Seconds: " + seconds);\n$.writeln("Ticks:   " + t.ticks);\n// Parse ticks back\nvar t2 = new Time();\nt2.ticks = t.ticks;\n$.writeln("Back:    " + t2.seconds + "s");`,
  },
  {
    id: "b-write-events",
    name: "Write to Events Panel",
    category: "Utilities",
    isBuiltin: true,
    body: `app.setSDKEventMessage("SmashPanel: Hello from ExtendScript", "informational");\n$.writeln("Message sent to Events panel");`,
  },
  {
    id: "b-sys-info",
    name: "Get System Information",
    category: "Utilities",
    isBuiltin: true,
    body: `$.writeln("OS:      " + $.os);\n$.writeln("Locale:  " + $.locale);\n$.writeln("Version: " + app.version);\n$.writeln("Build:   " + app.build);`,
  },
  {
    id: "b-debug-output",
    name: "Debug Console Output",
    category: "Utilities",
    isBuiltin: true,
    body: `$.writeln("writeln test");\n$.write("write test\\n");\n$.bp(); // breakpoint — only works in ESTK\nvar x = { a: 1, b: "hello" };\n$.writeln(x.toSource());`,
  },
];
