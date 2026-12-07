// .riv file inspector
// Full walkthrough: https://dev.to/hireriveanimator/whats-inside-a-riv-file-inspect-artboards-state-machines-and-view-models-in-js-197h

const out = document.getElementById("out");
const canvas = document.getElementById("canvas");
let r = null;

// Read the .riv header: 4 fingerprint bytes ("RIVE"), then major and minor
// versions as LEB128 variable-length unsigned integers.
function readHeader(buffer) {
  const bytes = new Uint8Array(buffer);
  const fingerprint = String.fromCharCode(...bytes.slice(0, 4));
  let offset = 4;

  function readVarUint() {
    let result = 0;
    let shift = 0;
    let byte;
    do {
      byte = bytes[offset++];
      result |= (byte & 0x7f) << shift;
      shift += 7;
    } while (byte & 0x80);
    return result;
  }

  const major = readVarUint();
  const minor = readVarUint();
  return { fingerprint, major, minor, sizeKB: (bytes.length / 1024).toFixed(1) };
}

document.getElementById("file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const buffer = await file.arrayBuffer();
  const header = readHeader(buffer);
  if (header.fingerprint !== "RIVE") {
    out.textContent = "This is not a .riv file.";
    return;
  }

  // Free the previous file before loading a new one
  if (r) r.cleanup();

  r = new rive.Rive({
    buffer,
    canvas,
    autoplay: true,
    autoBind: true,
    onLoad: () => {
      r.resizeDrawingSurfaceToCanvas();
      out.textContent = report(header);
      playFirstStateMachine();
    },
    onLoadError: (err) => {
      out.textContent = "Could not load file: " + JSON.stringify(err.data);
    },
  });
});

function report(header) {
  const lines = [];
  lines.push(`Format ${header.major}.${header.minor} · ${header.sizeKB} KB`);

  lines.push("\nARTBOARDS");
  for (const ab of r.contents.artboards) {
    lines.push(`- ${ab.name}`);
    lines.push(`  state machines: ${ab.stateMachines.map((sm) => sm.name).join(", ") || "none"}`);
    lines.push(`  timelines: ${ab.animations.join(", ") || "none"}`);
  }

  lines.push("\nVIEW MODELS");
  for (let i = 0; i < r.viewModelCount; i++) {
    const vm = r.viewModelByIndex(i);
    lines.push(`- ${vm.name} (instances: ${vm.instanceNames.join(", ") || "none"})`);
    for (const p of vm.properties) {
      lines.push(`  ${p.name}: ${p.type}`);
    }
  }

  const globals = r.globalViewModelNames();
  if (globals.length) lines.push(`\nGLOBAL VIEW MODELS: ${globals.join(", ")}`);

  lines.push("\nENUMS");
  lines.push(JSON.stringify(r.enums(), null, 2));

  return lines.join("\n");
}

// Without a stateMachine name, the current web runtime plays the first
// timeline, not the state machine. So pick the first state machine and reset.
function playFirstStateMachine() {
  const artboard = r.contents.artboards[0];
  const sm = artboard && artboard.stateMachines[0];
  if (!sm) return;

  r.reset({
    artboard: artboard.name,
    stateMachine: sm.name,
    autoplay: true,
    autoBind: true,
  });
}

// Keep the canvas sharp when the window size changes
window.addEventListener("resize", () => r && r.resizeDrawingSurfaceToCanvas());
