// ExtendScript bridge — single chokepoint for .jsx execution
// UXP Premiere Pro does not expose a direct evalScript equivalent the same way CEP did.
// The approach here mirrors what's available in the UXP DOM + falls back to app.evalScript.
// Verify the exact method name in your Premiere version via the UXP Developer Tool console:
//   const app = require("premierepro").Application.getInstance()
//   Object.keys(app).filter(k => k.includes('eval') || k.includes('script'))

declare const require: (id: string) => unknown;

type PPApp = {
  evalScript?: (code: string) => Promise<string>;
  executeScript?: (code: string) => Promise<string>;
};

function getApp(): PPApp {
  const premierepro = require("premierepro") as { Application: { getInstance(): PPApp } };
  return premierepro.Application.getInstance();
}

export type ScriptResult = {
  output: string;
  error: string | null;
  durationMs: number;
};

export async function evalScript(code: string): Promise<ScriptResult> {
  const start = Date.now();

  // Wrap user code to capture $.writeln output and handle errors
  const wrapped = `
(function() {
  var __output = [];
  var __origWriteln = $.writeln;
  $.writeln = function(t) { __output.push(String(t)); __origWriteln.apply($, arguments); };
  try {
    var __result = (function() { ${code} })();
    $.writeln = __origWriteln;
    var out = __output.length ? "OUTPUT:\\n" + __output.join("\\n") : "";
    var res = (__result !== undefined) ? ("\\nRESULT: " + JSON.stringify(__result)) : "";
    return (out + res).trim() || "undefined";
  } catch(e) {
    $.writeln = __origWriteln;
    return "ERROR: " + e.toString() + (e.line ? " (line " + e.line + ")" : "");
  }
})()
`;

  try {
    const app = getApp();
    const fn = app.evalScript ?? app.executeScript;
    if (!fn) {
      return {
        output: "",
        error: "evalScript not available on this Premiere build. Check the UXP Developer Tool console to find the correct method name.",
        durationMs: Date.now() - start,
      };
    }

    const raw = await fn.call(app, wrapped);
    const durationMs = Date.now() - start;

    if (typeof raw === "string" && raw.startsWith("ERROR:")) {
      return { output: "", error: raw.slice(7).trim(), durationMs };
    }

    return { output: raw ?? "", error: null, durationMs };
  } catch (err) {
    return {
      output: "",
      error: String(err),
      durationMs: Date.now() - start,
    };
  }
}

// Run a named .jsx file shipped with the panel
// Used by audio.jsx, reporter.jsx etc. for complex operations
export async function evalJSX(filename: string, callExpression: string): Promise<ScriptResult> {
  // Load the .jsx file content then eval it + the call expression
  // In UXP we can read from the plugin folder
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const uxp = require("uxp") as any;
  const folder = await uxp.storage.localFileSystem.getPluginFolder();
  const entry = await folder.getEntry(`jsx/${filename}`);
  if (!entry || !entry.isFile) {
    return {
      output: "",
      error: `jsx/${filename} not found in plugin folder`,
      durationMs: 0,
    };
  }
  const source = await entry.read({ format: "utf8" }) as string;
  return evalScript(`${source}\n${callExpression}`);
}
