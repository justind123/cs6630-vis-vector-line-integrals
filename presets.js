/************************************************
 * PRESETS for path and line equations
 ************************************************/

// presets for the path
const PATH_PRESETS = [
  { name: 'Circle', x: '5 * Math.cos(t)', y: '5 * Math.sin(t)', tEnd: 2 * Math.PI },
  { name: 'Diagonal line', x: 't - 5', y: 't - 5', tEnd: 10 },
  { name: 'Parabola', x: 't - 3', y: '(t - 3) ** 2 / 2 - 4', tEnd: 6 },
  { name: 'Spiral', x: 't * Math.cos(t)', y: 't * Math.sin(t)', tEnd: 8 },
  { name: 'Figure eight', x: '6 * Math.sin(t)', y: '6 * Math.sin(t) * Math.cos(t)', tEnd: 2 * Math.PI },
];

// presets for the vector field F(x, y) = [u, v]
const FIELD_PRESETS = [
  { name: 'Rotation', u: '-y', v: 'x' },
  { name: 'Radial (source)', u: 'x', v: 'y' },
  { name: 'Uniform', u: '1', v: '0' },
  { name: 'Shear', u: 'y', v: '0' },
  { name: 'Saddle', u: 'x', v: '-y' },
  { name: 'Waves', u: 'Math.sin(y)', v: 'Math.cos(x)' },
];
