# .riv File Inspector

A free, browser-based **.riv file inspector** for Rive. Drop in a `.riv` file to see everything you need before you write integration code:

- the format version and file size, read from the `.riv` header
- artboards, with their **state machines** and timelines
- **View Models**, their instances and every property with its type
- global View Models and **enums**

It then plays the first state machine, so you can see the file running.

**▶ Try it live: [hireriveanimator.github.io/riv-file-inspector](https://hireriveanimator.github.io/riv-file-inspector/)**. It runs in your browser and nothing is uploaded.

The article that explains how it works, the .riv format and common loading problems: **[What's Inside a .riv File? Inspect Artboards, State Machines and View Models in JS](https://dev.to/hireriveanimator/whats-inside-a-riv-file-inspect-artboards-state-machines-and-view-models-in-js-197h)**.

## Why

Every Rive runtime asks you for names: the artboard, the state machine and the View Model property paths. A typo or a renamed state machine fails quietly, and the animation "loads but does nothing". Dump the file first, then copy the names straight into your code.

## Run it locally

There's no build step. Serve the folder with any static server (the runtime loads WebAssembly, so opening the file directly may not work):

```bash
npx serve .
# or
python3 -m http.server
```

It uses the official web runtime [`@rive-app/webgl2`](https://www.npmjs.com/package/@rive-app/webgl2) (v2.57.1) from unpkg. With npm, `npm install @rive-app/webgl2` and `import * as rive from "@rive-app/webgl2"` instead.

## Reading the output

| You see | Use it for |
|---|---|
| Format 7.x | Major 7 is current. An import error usually means your runtime is older than the editor features used. |
| State machine names | Pass them as `stateMachine` in your code. |
| View Model properties | Your API: `vmi.number("path")`, `vmi.trigger("path")`, `vmi.enum("path")`. Nested View Models use slash paths like `Settings/volume`. |
| Instances | `autoBind: true` binds the instance marked "Default". Pick another one with `instanceByName()`. |

## Common .riv loading problems

- **CORS errors** when the file is on a CDN or S3: set CORS headers on the host.
- **Blurry animation**: give the canvas a CSS size and call `resizeDrawingSurfaceToCanvas()` in `onLoad`.
- **CSP blocks it**: the runtime uses WebAssembly, so allow `wasm-unsafe-eval`.
- **Nothing animates**: wrong state machine name or `autoplay` not set. Run the inspector.
- **Memory grows in a SPA**: call `cleanup()` when the view goes away.

## Need a Rive animator?

I'm Maxim, a Rive animator and motion designer with 10+ years of experience and 100+ projects. I make interactive mascots, animated logos and icons, and UI animations, delivered with clear names and documented View Models, so there's no guessing.

**See my work and get in touch at [hireriveanimator.com](https://hireriveanimator.com/).**

## License

MIT
