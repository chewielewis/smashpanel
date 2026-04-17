// Shared runtime helpers — loaded before audio.jsx / reporter.jsx
// ES3 compatible: no arrow functions, no let/const, no template literals

var SP = SP || {};

SP.toSeconds = function(timeObj) {
  if (!timeObj) return 0;
  if (typeof timeObj.seconds === "number") return timeObj.seconds;
  // Fallback: parse ticks. Premiere tick rate = 254016000000
  return parseInt(timeObj.ticks, 10) / 254016000000;
};

SP.formatTimecode = function(seconds) {
  var h = Math.floor(seconds / 3600);
  var m = Math.floor((seconds % 3600) / 60);
  var s = Math.floor(seconds % 60);
  var f = Math.round((seconds % 1) * 25); // assume 25fps display
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  return pad(h) + ":" + pad(m) + ":" + pad(s) + ":" + pad(f);
};

SP.getProject = function() {
  if (!app || !app.project) throw new Error("No active project");
  return app.project;
};

SP.getSequence = function() {
  var proj = SP.getProject();
  if (!proj.activeSequence) throw new Error("No active sequence");
  return proj.activeSequence;
};

SP.traverseItems = function(item, depth) {
  depth = depth || 0;
  var result = {
    name: item.name,
    type: item.type, // 1=clip, 2=bin, 3=sequence, 4=file
    nodeId: item.nodeId,
    treePath: item.treePath,
    children: []
  };
  if (item.type === 2 && item.children) { // bin
    for (var i = 0; i < item.children.numItems; i++) {
      result.children.push(SP.traverseItems(item.children[i], depth + 1));
    }
  }
  return result;
};

SP.safeStringify = function(obj) {
  // ExtendScript JSON.stringify is unreliable, use this
  var type = typeof obj;
  if (obj === null) return "null";
  if (type === "undefined") return "undefined";
  if (type === "string") return '"' + obj.replace(/"/g, '\\"') + '"';
  if (type === "number" || type === "boolean") return String(obj);
  if (obj instanceof Array) {
    var arrParts = [];
    for (var i = 0; i < obj.length; i++) arrParts.push(SP.safeStringify(obj[i]));
    return "[" + arrParts.join(",") + "]";
  }
  if (type === "object") {
    var objParts = [];
    for (var k in obj) {
      if (obj.hasOwnProperty(k)) {
        try { objParts.push('"' + k + '":' + SP.safeStringify(obj[k])); }
        catch(e) { objParts.push('"' + k + '":"[error]"'); }
      }
    }
    return "{" + objParts.join(",") + "}";
  }
  return '"' + String(obj) + '"';
};
