/************************************************
 * ENTRY POINT
 ************************************************/


// Completed by Justin Duross and Emmalee Ingman
//
// https://www.khanacademy.org/math/multivariable-calculus/integrating-multivariable-functions/line-integrals-in-vector-fields-articles/a/line-integrals-in-a-vector-field

// inital config for visualization
const config = {
  width: 600,
  height: 600,
  margin: 40
}

// current state for visualization,
// intended to change w/ interactivity
const state = {
  fieldText: {
    u: '-y',
    v: 'x',
  },
  F: null,
  domain: [-10, 10],
  step: 1,
  normalize: false,
  pathStyle: 'solid', // solid, gradient, or area styles
  animate: true,
  animationDuration: 2000,
  curveText: {
    x: '5 * Math.cos(t)',
    y: '5 * Math.sin(t)'
  },
  curve: { // integral path is represented as a parametric curve
    r: null,
    tRange: [0, Math.PI], // start and end for t used in r(t)
    samples: 1000 // number of samples to take along path
  }
}

// path animation timer
// global so we can start/stop it when needed
let pathTimer = null;

function stopPathAnimation() {
  if (pathTimer) pathTimer.stop();
  pathTimer = null;
}


const svg = createSvg('#vis', config);
defineArrowhead(svg);
const layers = createLayers(svg);

// builds the vector field from the user input boxes
// uses built-in Function class to pass strings as javascript
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function
function buildField(u, v) {
  // catch invalid syntax errors
  try {
    // Function() returns a function
    // this function, here called F, takes in parameters x and y
    // it returns array [u, v], where u and v come from the text input from the user
    const F = new Function('x', 'y', `return [${u}, ${v}];`);

    // quick error check to see if function is valid
    const [a, b] = F(1, 1);
    if (typeof a !== 'number' || typeof b !== 'number') {
      return null;
    }

    return F;
  } catch (error) {
    return null;
  }
}

function buildCurve(x, y) {
  // catch invalid syntax errors
  try {
    const r = new Function('t', `return [${x}, ${y}];`);

    const [a, b] = r(1);
    if (typeof a !== 'number' || typeof b !== 'number') {
      return null;
    }

    return r;
  } catch (error) {
    return null;
  }
}

// reads state defaults and populates input values
function initInputs() {
  d3.select('#curve-x').property('value', state.curveText.x);
  d3.select('#curve-y').property('value', state.curveText.y);
  d3.select('#t-end').property('value', state.curve.tRange[1]);
  d3.select('#samples').property('value', state.curve.samples);
  d3.select('#animate').property('checked', state.animate);
  d3.select('#duration').property('value', state.animationDuration);
  d3.select('#field-u').property('value', state.fieldText.u);
  d3.select('#field-v').property('value', state.fieldText.v);
  d3.select('#arrow-step').property('value', state.step);
  d3.select(`input[name="path-style"][value="${state.pathStyle}"]`).property('checked', true);
}

// updates input labels with user-selected values
function updateInputLabels() {
  d3.select('#t-end-value').text(formatNumber(Number(d3.select('#t-end').property('value')), 2));
  d3.select('#samples-value').text(d3.select('#samples').property('value'));
  d3.select('#duration-value').text(d3.select('#duration').property('value'));
  d3.select('#arrow-step-value').text(d3.select('#arrow-step').property('value'));
}

// reads inputs from user and sets state values
function readInputs() {
  const u = d3.select('#field-u').property('value');
  const v = d3.select('#field-v').property('value');
  const F = buildField(u, v);

  if (!F) {
    alert('Invalid formula. Use JavaScript syntax. ex: Math.sin(x), x**2');
    return false;
  }

  const x = d3.select('#curve-x').property('value');
  const y = d3.select('#curve-y').property('value');
  const r = buildCurve(x, y);
  if (!r) {
    alert('Invalid formula. Use JavaScript syntax with t. ex: 5*t*Math.sin(t)');
    return false;
  }

  state.fieldText = { u, v };
  state.F = F;
  state.curveText = { x: x, y: y };
  state.curve.r = r;
  state.curve.tRange = [state.curve.tRange[0], Number(d3.select('#t-end').property('value'))];
  state.curve.samples = Number(d3.select('#samples').property('value'));
  state.animate = d3.select('#animate').property('checked');
  state.animationDuration = Number(d3.select('#duration').property('value'));
  state.step = Number(d3.select('#arrow-step').property('value'));
  state.pathStyle = d3.select('input[name="path-style"]:checked').property('value');

  return true;
}

// adds options to preset input based on preset constants in presets.js
function fillPresetSelect(selector, presets) {
  d3.select(selector)
    .selectAll('option.preset')
    .data(presets)
    .join('option')
    .attr('class', 'preset')
    .attr('value', (d, i) => i)
    .text(d => d.name);
}

// detects which preset is currently selected
function syncPresetSelects() {
  // path preset
  const x = d3.select('#curve-x').property('value');
  const y = d3.select('#curve-y').property('value');
  const pathIndex = PATH_PRESETS.findIndex(p => p.x === x && p.y === y);
  d3.select('#path-preset').property('value', pathIndex >= 0 ? pathIndex : 'custom');

  // vector field preset
  const u = d3.select('#field-u').property('value');
  const v = d3.select('#field-v').property('value');
  const fieldIndex = FIELD_PRESETS.findIndex(p => p.u === u && p.v === v);
  d3.select('#field-preset').property('value', fieldIndex >= 0 ? fieldIndex : 'custom');
}

function setupPresets() {
  fillPresetSelect('#path-preset', PATH_PRESETS);
  fillPresetSelect('#field-preset', FIELD_PRESETS);

  // choosing a path preset fills x(t), y(t), and the t-end slider
  d3.select('#path-preset').on('change', (event) => {
    const preset = PATH_PRESETS[event.target.value];
    if (!preset) {
      return;
    }

    d3.select('#curve-x').property('value', preset.x);
    d3.select('#curve-y').property('value', preset.y);
    d3.select('#t-end').property('value', preset.tEnd);

    updateInputLabels();
  });

  // choosing a field preset fills u(x, y) and v(x, y)
  d3.select('#field-preset').on('change', (event) => {
    const preset = FIELD_PRESETS[event.target.value];
    if (!preset) {
      return;
    }

    d3.select('#field-u').property('value', preset.u);
    d3.select('#field-v').property('value', preset.v);
  });

  // hand-editing an equation switches the dropdown to "Custom" once it stops matching
  d3.selectAll('#curve-x, #curve-y, #field-u, #field-v').on('input', syncPresetSelects);

  // pick the right option on page load based on the state defaults
  syncPresetSelects();
}


// init config panel with input defaults and labels
function setupConfig() {
  initInputs();
  setupPresets();
  updateInputLabels();

  // keep slider labels live while dragging
  d3.selectAll('.config input[type="range"]').on('input', updateInputLabels);

  // apply all inputs and redraw only when Render is clicked
  d3.select('#render-button').on('click', () => {
    if (readInputs()) {
      render();
    }
  });
}

function render() {
  const scales = createScales();
  drawAxes(layers, scales);

  const fieldSamples = sampleField(state.F, state.domain, state.step);
  drawField(layers.field, fieldSamples, scales, state);

  const pathSamples = sampleCurve(state.curve);
  const segments = buildSegments(state.F, pathSamples);
  const colorScale = createDivergingScale(segments.map(d => d.cumulative));
  updatePathLegend(colorScale);

  if (state.animate) {
    animatePath(segments, scales, colorScale);
  } else {
    showPath(segments, scales, colorScale);
  }
}

setupConfig();
// builds F and r in state from the default user text values
readInputs();
render();