import assert from 'node:assert/strict';
import test from 'node:test';
import { createBackgroundRenderer } from '../src/components/Backgrounds/createBackgroundRenderer.js';

const cases = [
  ['WebGL unavailable', () => null, ['webgl2', 'webgl'], false],
  ['browser rejects WebGL', () => { throw new Error('WebGL disabled'); }, ['webgl2', 'webgl'], false],
  ['WebGL2 available', (name, context) => name === 'webgl2' ? context : null, ['webgl2', 'webgl2'], true],
  ['only WebGL1 available', (name, context) => name === 'webgl' ? context : null, ['webgl2', 'webgl', 'webgl'], true],
  ['WebGL2 throws but WebGL1 works', (name, context) => {
    if (name === 'webgl2') throw new Error('WebGL2 disabled');
    return context;
  }, ['webgl2', 'webgl', 'webgl'], true],
  ['lost context', () => ({ isContextLost: () => true }), ['webgl2', 'webgl'], false],
];

const expectedAttributes = {
  alpha: true,
  depth: false,
  stencil: false,
  antialias: false,
  premultipliedAlpha: false,
  preserveDrawingBuffer: false,
  powerPreference: 'default',
};

for (const [label, getContext, versions, available] of cases) {
  test(label, () => {
    const calls = [];
    const canvas = {
      style: {},
      getContext(name, attributes) {
        calls.push([name, { ...attributes }]);
        return getContext(name, context);
      },
    };
    const context = {
      canvas,
      isContextLost: () => false,
      getExtension: () => null,
      getParameter: () => null,
    };
    const renderer = createBackgroundRenderer({ canvas, dpr: 2, alpha: true, depth: false });

    assert.deepEqual(calls.map(([name]) => name), versions);
    for (const [, attributes] of calls) assert.deepEqual(attributes, expectedAttributes);

    if (!available) {
      assert.equal(renderer, null);
      return;
    }
    assert.equal(renderer.gl, context);
    assert.equal(renderer.gl.canvas, canvas);
    assert.equal(renderer.isWebgl2, versions.at(-1) === 'webgl2');
    assert.equal(renderer.dpr, 2);
  });
}
