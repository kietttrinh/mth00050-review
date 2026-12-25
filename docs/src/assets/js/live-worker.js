/* Runs tools/tracer.py under Pyodide (CPython compiled to WebAssembly) so that an edited demo can be traced in the page.
 *
 * Pyodide is MPL-2.0 licensed and is loaded from a CDN only when somebody presses "Edit"; see NOTICES.md.
 * Messages in:  {id, type: 'init' | 'run', tracer: URL of tracer.py, payload: JSON string}
 * Messages out: {id, type: 'status' | 'ready' | 'result' | 'fail', ...}
 */
var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
importScripts(PYODIDE + 'pyodide.js');

var ready = null;
function boot(tracerUrl) {
  if (!ready) {
    ready = (async function () {
      var py = await loadPyodide({ indexURL: PYODIDE });
      var text = await (await fetch(tracerUrl)).text();
      py.FS.writeFile('/tracer.py', text);
      py.runPython("import sys\nsys.path.insert(0, '/')\nimport tracer");
      return py;
    })();
  }
  return ready;
}

onmessage = async function (e) {
  var m = e.data;
  try {
    postMessage({ id: m.id, type: 'status', text: 'loading' });
    var py = await boot(m.tracer);
    if (m.type === 'init') { postMessage({ id: m.id, type: 'ready' }); return; }
    postMessage({ id: m.id, type: 'status', text: 'running' });
    var out = py.pyimport('tracer').run_live(m.payload);
    postMessage({ id: m.id, type: 'result', result: out });
  } catch (err) {
    postMessage({ id: m.id, type: 'fail', message: String(err && err.message || err) });
  }
};
