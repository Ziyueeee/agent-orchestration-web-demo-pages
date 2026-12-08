// Web rendering of the Android handoff, with a subtle waiting-light treatment.
// Source: /Users/zoeyzhang/Downloads/BorderBeam.kt (2026-09-07)
// SHA-256: 7518e26110b28306a8409e66754aea4c647bf9c6b9f7f1b20085a3be3b3e012f
// Android dp is mapped to the phone preview's unscaled CSS pixels.
import {mountBeamMotion} from './beam-motion.js?v=waiting-pulse-2';

const glow = [
  [32,30,126,255], [36,27,140,255], [55,39,130,255],
  [85,74,110,255], [125,115,91,255], [170,165,83,255],
  [215,216,89,245], [255,255,95,220], [240,255,108,199],
  [215,255,94,207], [170,205,72,232], [125,143,80,255],
  [80,80,99,255], [48,37,132,255], [32,30,126,255],
];
const core = glow.map(color => [...color]);
core[5] = [150,190,205,255];
core[6] = [215,225,236,255];
core[7] = [255,247,250,255];
core[8] = [225,248,230,246];
core[9] = [165,238,184,226];
const white = [0,0,2,8,24,70,145,220,170,90,34,10,2,0,0]
  .map(alpha => [alpha,248,252,255]);

const layers = [
  {name:'outer-glow', width:28, blur:18, alpha:95, colors:glow, offset:0},
  {name:'mid-glow', width:9, blur:4, alpha:180, colors:glow, offset:0},
  {name:'white-bloom', width:6, blur:11, alpha:125, colors:white, offset:4},
  {name:'inner-glow', width:4, blur:4, alpha:85, colors:white, offset:4},
  {name:'white-core', width:2.8, blur:0, alpha:235, colors:core, offset:4},
];

// Warm warning treatment centred on #F6450F. Preserve every stop's alpha,
// mask, blur and phase when crossfading to the pause palette.
const warningGlow = [
  [91,22,6], [120,28,5], [166,38,5], [214,49,6], [246,69,15],
  [255,91,27], [255,119,48], [255,151,82], [255,119,48],
  [246,69,15], [213,49,7], [166,37,5], [120,27,6], [82,20,8], [91,22,6],
];
const warningBloom = [
  [246,69,15], [246,69,15], [247,75,20], [250,91,37], [253,112,58],
  [255,140,91], [255,177,137], [255,214,190], [255,177,137],
  [255,140,91], [253,112,58], [250,91,37], [247,75,20], [246,69,15], [246,69,15],
];
const warningCore = [
  [116,27,6], [148,33,5], [193,43,5], [228,55,8], [246,69,15],
  [255,104,47], [255,166,122], [255,239,225], [255,194,163],
  [255,128,76], [246,69,15], [207,46,6], [160,35,5], [111,25,7], [116,27,6],
];

function warningColors(layer) {
  const palette = layer.name === 'white-core' ? warningCore
    : layer.colors === white ? warningBloom : warningGlow;
  return layer.colors.map(([alpha],index) => [alpha,...palette[index]]);
}

function gradient(colors) {
  // A 180° repeat gives two opposing light bands. Android's sweep starts at
  // the right edge, corresponding to CSS conic-gradient's 90° origin.
  const stops = colors.map(([a,r,g,b],index) =>
    `rgba(${r},${g},${b},${a/255}) ${index/(colors.length-1)*180}deg`);
  return `repeating-conic-gradient(from 90deg,${stops.join(',')})`;
}

export function mountBorderBeam(element, companionGlow) {
  const screen = element.parentElement;
  const width = screen.clientWidth, height = screen.clientHeight;
  const screenCorner = parseFloat(getComputedStyle(screen).borderTopLeftRadius);
  const coreWidth = layers.find(layer => layer.name === 'white-core').width;
  // The stroke's OUTER contour must coincide with the screen clip, including
  // at the corners. Half a stroke inward requires half a stroke LESS radius.
  // Android's additional inset / corner compensation is not applicable to CSS.
  const inset = coreWidth / 2;
  const corner = Math.max(0,screenCorner-inset);
  const content = document.createDocumentFragment();
  const base = document.createElement('div');
  base.className = 'beam-baseline';
  content.append(base);
  const envelope = document.createElement('div');
  envelope.className = 'beam-glow-envelope';
  content.append(envelope);
  const rotors = [];

  for (const layer of layers) {
    // Cache each rounded stroke as a static alpha mask. Only the color field
    // rotates; the screen geometry and blur are never animated or recomputed.
    const blur = layer.blur ? ` filter="url(#soft)"` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${layer.blur}"/></filter></defs><rect x="${inset}" y="${inset}" width="${width-inset*2}" height="${height-inset*2}" rx="${corner}" fill="none" stroke="white" stroke-width="${layer.width}"${blur}/></svg>`;
    const mask = document.createElement('div');
    mask.className = 'beam-layer';
    mask.dataset.layer = layer.name;
    const maskImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    mask.style.maskImage = maskImage;
    mask.style.webkitMaskImage = maskImage;
    mask.style.opacity = layer.alpha / 255;
    const rotor = document.createElement('div');
    rotor.className = 'beam-rotor';
    rotor.dataset.phase = layer.offset;
    rotor.style.setProperty('--beam-active-gradient',gradient(layer.colors));
    rotor.style.setProperty('--beam-warning-gradient',gradient(warningColors(layer)));
    mask.append(rotor);
    rotors.push(rotor);
    (layer.name === 'white-core' ? content : envelope).append(mask);
  }
  element.replaceChildren(content);
  return mountBeamMotion(rotors, [{element:envelope}, {element:companionGlow, strength:.55}]);
}
