import { Renderer } from "ogl";

// Reuse the actual canvas so a capability probe never allocates a second
// WebGL context. These attributes match OGL's renderer defaults.
export function createBackgroundRenderer({
  canvas = document.createElement("canvas"),
  alpha = false,
  depth = true,
  dpr = 1,
} = {}) {
  const attributes = {
    alpha,
    depth,
    stencil: false,
    antialias: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: "default",
  };

  for (const [name, version] of [["webgl2", 2], ["webgl", 1]]) {
    let context;
    try {
      context = canvas.getContext(name, attributes);
    } catch {
      // Some browsers deny context creation rather than returning null.
      continue;
    }
    if (context && !context.isContextLost()) {
      return new Renderer({ canvas, alpha, depth, dpr, webgl: version });
    }
  }
  return null;
}
