// Minimalist matte-gray human figure + #E84C3D pulsing target muscle SVG generator
// Slide 1: Exercise Pose Animation (original)
// Slide 2: Detailed Front/Back Anatomical Muscle Map with Chinese labels

const MUSCLE_DOTS = {
  diaphragm: [160, 122, 22, 11],
  ribs: [160, 112, 30, 12],
  left_rib: [142, 112, 14, 15],
  right_waist: [178, 134, 13, 14],
  core: [160, 130, 18, 16],
  lower_abs: [160, 142, 18, 10],
  pelvis: [160, 152, 24, 9],
  left_oblique: [145, 134, 12, 16],
  right_oblique: [175, 134, 12, 16],
  glutes: [160, 160, 26, 13],
  left_glute: [144, 158, 14, 13],
  right_glute: [176, 158, 14, 13],
  glute_deep: [174, 158, 15, 12],
  glute_med: [138, 154, 12, 12],
  hip_flexor: [148, 156, 13, 12],
  inner_thigh: [160, 178, 16, 14],
  quad: [160, 178, 22, 18],
  it_band: [182, 180, 9, 24],
  hamstrings: [160, 182, 22, 16],
  calf: [160, 206, 18, 14],
  foot_arch: [178, 212, 16, 8],
  upper_back: [160, 96, 28, 15],
  thoracic: [160, 104, 16, 20],
  lats: [160, 112, 34, 16],
  rear_delt: [136, 88, 11, 10],
  neck_trap: [146, 76, 15, 9],
  pec_minor: [144, 92, 13, 9],
  obliques: [160, 132, 26, 14],
  lower_back: [160, 140, 20, 12]
};

// Detailed front/back anatomical map regions
// Front center x=86, Back center x=234, viewBox="0 0 320 230"
const MUSCLE_META = {
  diaphragm: { label: '膈肌(呼吸肌)', side: 'front', shapes: [
    'M68,94 Q86,84 104,94 Q86,102 68,94 Z'
  ], tx: 16, ty: 88, lx: 76, ly: 93 },
  ribs: { label: '下肋间肌', side: 'front', shapes: [
    'M65,86 Q72,96 76,104 L68,104 Q63,95 65,86 Z',
    'M107,86 Q100,96 96,104 L104,104 Q109,95 107,86 Z'
  ], tx: 16, ty: 102, lx: 67, ly: 97 },
  left_rib: { label: '左侧胸凹肌群', side: 'front', shapes: [
    'M95,78 Q106,82 106,101 L95,103 Z'
  ], tx: 132, ty: 84, lx: 104, ly: 90 },
  pec_minor: { label: '胸小肌', side: 'front', shapes: [
    'M90,64 Q106,64 108,76 L92,76 Z'
  ], tx: 132, ty: 60, lx: 104, ly: 69 },
  core: { label: '腹横肌(核心)', side: 'front', shapes: [
    'M73,96 L99,96 L97,122 L75,122 Z'
  ], tx: 16, ty: 112, lx: 74, ly: 108 },
  lower_abs: { label: '下腹深层', side: 'front', shapes: [
    'M74,109 L98,109 L95,126 Q86,130 77,126 Z'
  ], tx: 16, ty: 124, lx: 75, ly: 118 },
  pelvis: { label: '骨盆底/后倾肌', side: 'front', shapes: [
    'M70,118 Q86,132 102,118 L99,129 Q86,137 73,129 Z'
  ], tx: 130, ty: 124, lx: 100, ly: 124 },
  obliques: { label: '腹内外斜肌', side: 'front', shapes: [
    'M68,94 L75,96 L74,122 L68,118 Z',
    'M104,94 L97,96 L98,122 L104,118 Z'
  ], tx: 16, ty: 108, lx: 69, ly: 106 },
  left_oblique: { label: '左腰腹侧链', side: 'front', shapes: [
    'M97,95 L105,96 L104,122 L97,122 Z'
  ], tx: 130, ty: 108, lx: 104, ly: 108 },
  right_oblique: { label: '右腰腹侧链', side: 'front', shapes: [
    'M67,95 L75,96 L75,122 L68,122 Z'
  ], tx: 14, ty: 108, lx: 68, ly: 108 },
  hip_flexor: { label: '髂腰肌', side: 'front', shapes: [
    'M73,115 L83,124 L78,139 L70,130 Z',
    'M99,115 L89,124 L94,139 L102,130 Z'
  ], tx: 16, ty: 136, lx: 73, ly: 129 },
  inner_thigh: { label: '大腿内收肌', side: 'front', shapes: [
    'M79,134 L85,134 L84,166 L77,162 Z',
    'M87,134 L93,134 L95,162 L88,166 Z'
  ], tx: 130, ty: 152, lx: 93, ly: 149 },
  quad: { label: '股四头肌', side: 'front', shapes: [
    'M69,132 L82,134 L80,168 L70,166 Z',
    'M90,134 L103,132 L102,166 L92,168 Z'
  ], tx: 16, ty: 154, lx: 70, ly: 150 },
  it_band: { label: '髂胫束/外侧', side: 'front', shapes: [
    'M66,130 L71,132 L70,168 L65,166 Z',
    'M101,132 L106,130 L107,166 L102,168 Z'
  ], tx: 130, ty: 168, lx: 106, ly: 150 },
  foot_arch: { label: '足底筋膜/足弓', side: 'front', shapes: [
    'M67,204 L81,204 L81,213 L65,213 Z',
    'M91,204 L105,204 L107,213 L91,213 Z'
  ], tx: 128, ty: 207, lx: 106, ly: 208 },

  // Back view (center x=234)
  neck_trap: { label: '上斜方肌', side: 'back', shapes: [
    'M222,52 Q234,58 246,52 L254,65 L214,65 Z'
  ], tx: 274, ty: 50, lx: 247, ly: 58 },
  rear_delt: { label: '三角肌后束', side: 'back', shapes: [
    'M206,65 Q214,62 218,74 L208,82 Z',
    'M262,65 Q254,62 250,74 L260,82 Z'
  ], tx: 156, ty: 68, lx: 209, ly: 72 },
  upper_back: { label: '中下斜方/菱形肌', side: 'back', shapes: [
    'M219,65 L249,65 L242,96 L226,96 Z'
  ], tx: 272, ty: 78, lx: 246, ly: 80 },
  thoracic: { label: '胸椎竖脊肌', side: 'back', shapes: [
    'M228,66 L240,66 L239,106 L229,106 Z'
  ], tx: 272, ty: 94, lx: 239, ly: 88 },
  lats: { label: '背阔肌', side: 'back', shapes: [
    'M214,76 L228,84 L226,114 L216,108 Z',
    'M254,76 L240,84 L242,114 L252,108 Z'
  ], tx: 154, ty: 98, lx: 217, ly: 96 },
  right_waist: { label: '右侧腰方肌', side: 'back', shapes: [
    'M236,102 L249,102 L248,124 L236,124 Z'
  ], tx: 272, ty: 112, lx: 248, ly: 113 },
  lower_back: { label: '下腰竖脊肌', side: 'back', shapes: [
    'M224,104 L244,104 L244,124 L224,124 Z'
  ], tx: 272, ty: 122, lx: 244, ly: 114 },
  glutes: { label: '臀大肌', side: 'back', shapes: [
    'M216,121 Q234,116 252,121 L251,143 Q234,149 217,143 Z'
  ], tx: 274, ty: 136, lx: 251, ly: 132 },
  left_glute: { label: '左臀肌', side: 'back', shapes: [
    'M216,121 Q226,118 233,122 L233,143 Q223,147 217,142 Z'
  ], tx: 156, ty: 134, lx: 217, ly: 133 },
  right_glute: { label: '右臀肌', side: 'back', shapes: [
    'M235,122 Q242,118 252,121 L251,142 Q245,147 235,143 Z'
  ], tx: 274, ty: 134, lx: 251, ly: 133 },
  glute_deep: { label: '梨状肌(臀深层)', side: 'back', shapes: [
    'M217,125 L231,129 L229,138 L217,136 Z',
    'M251,125 L237,129 L239,138 L251,136 Z'
  ], tx: 272, ty: 140, lx: 250, ly: 132 },
  glute_med: { label: '臀中肌', side: 'back', shapes: [
    'M216,118 L226,120 L224,129 L214,127 Z',
    'M252,118 L242,120 L244,129 L254,127 Z'
  ], tx: 156, ty: 120, lx: 215, ly: 123 },
  hamstrings: { label: '腘绳肌(大腿后)', side: 'back', shapes: [
    'M217,144 L231,144 L229,174 L218,174 Z',
    'M237,144 L251,144 L250,174 L239,174 Z'
  ], tx: 272, ty: 162, lx: 250, ly: 159 },
  calf: { label: '腓肠肌/比目鱼肌', side: 'back', shapes: [
    'M218,178 L229,178 L226,204 L220,204 Z',
    'M239,178 L250,178 L248,204 L242,204 Z'
  ], tx: 270, ty: 192, lx: 249, ly: 191 }
};

function renderPulse(cx, cy, rx, ry) {
  return `
    <ellipse class="muscle-pulse-ring" cx="${cx}" cy="${cy}" rx="${rx + 4}" ry="${ry + 4}"/>
    <ellipse class="muscle-pulse" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>
  `;
}

function renderPoseBase(pose) {
  const B = 'var(--svg-body)';
  const P = 'var(--svg-prop)';
  switch (pose) {
    case 'supine_9090':
      return {
        body: `
          <rect x="34" y="182" width="252" height="8" rx="4" fill="${P}"/>
          <rect x="218" y="132" width="54" height="50" rx="10" fill="${P}"/>
          <g class="motion-bob">
            <circle cx="70" cy="162" r="16" fill="${B}"/>
            <rect x="88" y="156" width="82" height="24" rx="12" fill="${B}"/>
            <path d="M168 164 L212 128 L254 128" fill="none" stroke="${B}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M126 164 L138 142" fill="none" stroke="${B}" stroke-width="11" stroke-linecap="round"/>
          </g>
        `,
        spots: [[126, 160, 24, 12], [156, 164, 18, 10]]
      };
    case 'supine_tilt':
    case 'glute_bridge':
      return {
        body: `
          <rect x="34" y="188" width="252" height="8" rx="4" fill="${P}"/>
          <g class="motion-bob">
            <circle cx="72" cy="168" r="15" fill="${B}"/>
            <path d="M88 170 L166 ${pose === 'glute_bridge' ? 142 : 172}" fill="none" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <path d="M166 ${pose === 'glute_bridge' ? 142 : 172} L216 124 L236 180" fill="none" stroke="${B}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="96" y1="176" x2="152" y2="180" stroke="${B}" stroke-width="10" stroke-linecap="round"/>
          </g>
        `,
        spots: pose === 'glute_bridge'
          ? [[166, 145, 22, 12], [192, 134, 18, 10]]
          : [[148, 168, 22, 11], [168, 172, 14, 9]]
      };
    case 'deadbug':
      return {
        body: `
          <rect x="34" y="186" width="252" height="8" rx="4" fill="${P}"/>
          <circle cx="74" cy="166" r="15" fill="${B}"/>
          <rect x="92" y="160" width="84" height="22" rx="11" fill="${B}"/>
          <g class="motion-bob">
            <path d="M108 160 L108 106" fill="none" stroke="${B}" stroke-width="11" stroke-linecap="round"/>
            <path d="M170 164 L182 118 L224 118" fill="none" stroke="${B}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M170 166 L214 148 L242 178" fill="none" stroke="${B}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.68"/>
          </g>
        `,
        spots: [[142, 167, 26, 11]]
      };
    case 'side_plank_l':
    case 'side_plank_r':
      return {
        body: `
          <rect x="38" y="184" width="244" height="8" rx="4" fill="${P}"/>
          <g class="motion-bob">
            <circle cx="${pose === 'side_plank_l' ? 92 : 228}" cy="112" r="15" fill="${B}"/>
            <path d="M${pose === 'side_plank_l' ? '106 122 L212 166' : '214 122 L108 166'}" fill="none" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <path d="M${pose === 'side_plank_l' ? '106 130 L106 178' : '214 130 L214 178'}" fill="none" stroke="${B}" stroke-width="12" stroke-linecap="round"/>
            <path d="M${pose === 'side_plank_l' ? '212 166 L246 178' : '108 166 L74 178'}" fill="none" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
          </g>
        `,
        spots: [[160, 148, 22, 12], [pose === 'side_plank_l' ? 148 : 172, 152, 14, 10]]
      };
    case 'cat_cow':
      return {
        body: `
          <rect x="38" y="186" width="244" height="8" rx="4" fill="${P}"/>
          <g class="motion-bob">
            <circle cx="88" cy="118" r="15" fill="${B}"/>
            <path d="M104 122 Q158 92 212 126" fill="none" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <line x1="112" y1="128" x2="108" y2="180" stroke="${B}" stroke-width="12" stroke-linecap="round"/>
            <line x1="208" y1="130" x2="212" y2="180" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
          </g>
        `,
        spots: [[154, 108, 26, 13]]
      };
    case 'foam_calf':
    case 'foam_quad':
    case 'foam_glute':
    case 'foam_thoracic':
      return {
        body: `
          <rect x="34" y="188" width="252" height="8" rx="4" fill="${P}"/>
          <circle cx="${pose === 'foam_calf' ? 196 : pose === 'foam_quad' ? 174 : pose === 'foam_glute' ? 152 : 122}" cy="176" r="12" fill="#9AA3AF"/>
          <g class="motion-bob">
            <circle cx="76" cy="138" r="14" fill="${B}"/>
            <path d="M90 144 L158 158 L236 164" fill="none" stroke="${B}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="94" y1="150" x2="88" y2="184" stroke="${B}" stroke-width="11" stroke-linecap="round"/>
          </g>
        `,
        spots: pose === 'foam_calf'
          ? [[202, 162, 22, 10]]
          : pose === 'foam_quad'
          ? [[176, 158, 24, 11]]
          : pose === 'foam_glute'
          ? [[152, 158, 20, 13]]
          : [[122, 150, 22, 12]]
      };
    case 'incline_walk':
      return {
        body: `
          <line x1="56" y1="196" x2="262" y2="164" stroke="${P}" stroke-width="14" stroke-linecap="round"/>
          <rect x="236" y="88" width="10" height="80" rx="5" fill="${P}"/>
          <g class="motion-bob">
            <circle cx="164" cy="64" r="15" fill="${B}"/>
            <line x1="162" y1="82" x2="152" y2="132" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <path d="M150 132 L124 182" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
            <path d="M154 132 L182 174" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
            <path d="M160 94 L142 126" stroke="${B}" stroke-width="11" stroke-linecap="round"/>
          </g>
        `,
        spots: [[148, 136, 18, 12], [134, 164, 14, 16]]
      };
    case 'elliptical':
      return {
        body: `
          <rect x="64" y="188" width="192" height="10" rx="5" fill="${P}"/>
          <line x1="218" y1="80" x2="206" y2="188" stroke="${P}" stroke-width="8" stroke-linecap="round"/>
          <g class="motion-bob">
            <circle cx="148" cy="64" r="15" fill="${B}"/>
            <line x1="148" y1="82" x2="146" y2="132" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <path d="M146 132 L116 178" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
            <path d="M148 132 L182 180" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
            <path d="M150 92 L208 104" stroke="${B}" stroke-width="11" stroke-linecap="round"/>
          </g>
        `,
        spots: [[146, 136, 18, 12], [166, 158, 14, 16]]
      };
    case 'recumbent_bike':
      return {
        body: `
          <rect x="76" y="186" width="176" height="10" rx="5" fill="${P}"/>
          <path d="M98 118 L114 166 L154 166" fill="none" stroke="${P}" stroke-width="10" stroke-linecap="round"/>
          <circle cx="222" cy="166" r="24" fill="none" stroke="${P}" stroke-width="8"/>
          <g class="motion-bob">
            <circle cx="122" cy="84" r="15" fill="${B}"/>
            <path d="M118 102 L134 152" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <path d="M138 152 L182 142 L218 164" fill="none" stroke="${B}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        `,
        spots: [[166, 146, 20, 12], [140, 154, 14, 11]]
      };
    case 'wall_sit':
      return {
        body: `
          <rect x="88" y="42" width="12" height="156" rx="6" fill="${P}"/>
          <circle cx="118" cy="74" r="15" fill="${B}"/>
          <line x1="112" y1="92" x2="112" y2="144" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
          <path d="M114 144 L172 152 L180 194" fill="none" stroke="${B}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
        `,
        spots: [[148, 148, 22, 11], [116, 140, 14, 11]]
      };
    case 'seated_foot':
      return {
        body: `
          <rect x="44" y="182" width="232" height="8" rx="4" fill="${P}"/>
          <g class="motion-bob">
            <path d="M110 80 L110 156 L194 176 Q216 176 218 166" fill="none" stroke="${B}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="164" cy="176" r="11" fill="#9AA3AF"/>
          </g>
        `,
        spots: [[162, 170, 26, 9]]
      };
    case 'cable_row':
    case 'face_pull':
    case 'cable_pallof':
    case 'seated_row':
    case 'reverse_fly':
    case 'lat_pulldown':
      return {
        body: `
          <rect x="242" y="44" width="10" height="156" rx="5" fill="${P}"/>
          <line x1="168" y1="${pose === 'lat_pulldown' ? 56 : pose === 'face_pull' ? 80 : 108}" x2="242" y2="${pose === 'lat_pulldown' ? 52 : pose === 'face_pull' ? 80 : 108}" stroke="${B}" stroke-width="4" stroke-dasharray="6 4"/>
          <g class="motion-bob">
            <circle cx="144" cy="64" r="15" fill="${B}"/>
            <line x1="144" y1="82" x2="144" y2="142" stroke="${B}" stroke-width="26" stroke-linecap="round"/>
            <line x1="138" y1="142" x2="130" y2="196" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
            <line x1="152" y1="142" x2="162" y2="196" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
            <path d="M148 94 L196 ${pose === 'lat_pulldown' ? 74 : pose === 'face_pull' ? 82 : 108}" fill="none" stroke="${B}" stroke-width="12" stroke-linecap="round"/>
          </g>
        `,
        spots: pose === 'cable_pallof'
          ? [[144, 126, 18, 16]]
          : [[144, 96, 20, 14], [136, 108, 14, 14]]
      };
    case 'psoas_stretch':
    case 'calf_stretch':
      return {
        body: `
          <rect x="44" y="188" width="232" height="8" rx="4" fill="${P}"/>
          <g class="motion-bob">
            <circle cx="164" cy="68" r="15" fill="${B}"/>
            <line x1="160" y1="86" x2="152" y2="138" stroke="${B}" stroke-width="22" stroke-linecap="round"/>
            <path d="M156 138 L204 146 L208 186" fill="none" stroke="${B}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M148 138 L108 182" fill="none" stroke="${B}" stroke-width="15" stroke-linecap="round"/>
          </g>
        `,
        spots: pose === 'psoas_stretch'
          ? [[146, 142, 16, 12]]
          : [[118, 170, 14, 14]]
      };
    default:
      return null;
  }
}

export function renderAnatomySVG(exercise) {
  const custom = renderPoseBase(exercise.svgPose);
  if (custom) {
    const pulses = custom.spots.map(([cx, cy, rx, ry]) => renderPulse(cx, cy, rx, ry)).join('');
    return `
      <svg class="demo-svg" viewBox="0 0 320 230" aria-label="${exercise.name}">
        ${custom.body}
        ${pulses}
      </svg>
    `;
  }

  const spots = (exercise.muscles || ['core'])
    .map((m) => MUSCLE_DOTS[m])
    .filter(Boolean)
    .map(([cx, cy, rx, ry]) => renderPulse(cx, cy, rx, ry))
    .join('');

  return `
    <svg class="demo-svg" viewBox="0 0 320 230" aria-label="${exercise.name}">
      <rect x="64" y="212" width="192" height="6" rx="3" fill="var(--svg-prop)"/>
      <g class="motion-bob">
        <circle cx="160" cy="48" r="18" fill="var(--svg-body)"/>
        <rect x="132" y="72" width="56" height="74" rx="22" fill="var(--svg-body)"/>
        <line x1="124" y1="84" x2="106" y2="146" stroke="var(--svg-body)" stroke-width="14" stroke-linecap="round"/>
        <line x1="196" y1="84" x2="214" y2="146" stroke="var(--svg-body)" stroke-width="14" stroke-linecap="round"/>
        <line x1="144" y1="148" x2="138" y2="208" stroke="var(--svg-body)" stroke-width="18" stroke-linecap="round"/>
        <line x1="176" y1="148" x2="182" y2="208" stroke="var(--svg-body)" stroke-width="18" stroke-linecap="round"/>
        ${spots}
      </g>
    </svg>
  `;
}

function anatomicalDefs() {
  return `
    <defs>
      <linearGradient id="anatBodyBase" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#4B5563"/>
        <stop offset="32%" stop-color="#7B8696"/>
        <stop offset="68%" stop-color="#9CA6B5"/>
        <stop offset="100%" stop-color="#4B5563"/>
      </linearGradient>
      <linearGradient id="anatMuscleCool" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#B9C2CF" stop-opacity="0.72"/>
        <stop offset="55%" stop-color="#6B7585" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="#3E4654" stop-opacity="0.88"/>
      </linearGradient>
      <linearGradient id="anatMuscleDeep" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#586170" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#2D333F" stop-opacity="0.92"/>
      </linearGradient>
      <linearGradient id="anatActiveGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF7A6D"/>
        <stop offset="48%" stop-color="#E84C3D"/>
        <stop offset="100%" stop-color="#A81F16"/>
      </linearGradient>
      <filter id="anatGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.2" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
      <pattern id="muscleStriation" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
        <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,255,255,0.28)" stroke-width="0.9"/>
      </pattern>
      <radialGradient id="anatHeadGrad" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#B8C1CE"/>
        <stop offset="65%" stop-color="#6E7787"/>
        <stop offset="100%" stop-color="#3E4552"/>
      </radialGradient>
    </defs>
  `;
}

function jointDot(x, y, r = 2) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#E5E7EB" stroke="#374151" stroke-width="0.7" opacity="0.85"/>`;
}

function frontAnatomySilhouette(cx) {
  return `
    <g class="anat-figure">
      <!-- Ground shadow -->
      <ellipse cx="${cx}" cy="214" rx="28" ry="4" fill="#000000" opacity="0.16"/>
      <!-- Head & Neck -->
      <ellipse cx="${cx}" cy="34" rx="11.5" ry="13.5" fill="url(#anatHeadGrad)" stroke="#374151" stroke-width="0.7"/>
      <rect x="${cx - 4.5}" y="46" width="9" height="9" rx="3.5" fill="url(#anatBodyBase)"/>
      <!-- Base Body Silhouette -->
      <path d="M${cx - 24},61 Q${cx},52 ${cx + 24},61 L${cx + 20},98 L${cx + 18},119 Q${cx},128 ${cx - 18},119 L${cx - 20},98 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.7"/>
      <!-- Arms -->
      <path d="M${cx - 24},62 Q${cx - 31},68 ${cx - 30},84 L${cx - 34},114 Q${cx - 32},120 ${cx - 26},116 L${cx - 22},90 L${cx - 19},78 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.6"/>
      <path d="M${cx + 24},62 Q${cx + 31},68 ${cx + 30},84 L${cx + 34},114 Q${cx + 32},120 ${cx + 26},116 L${cx + 22},90 L${cx + 19},78 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.6"/>
      <!-- Pelvis & Legs -->
      <path d="M${cx - 18},118 L${cx + 18},118 L${cx + 21},138 L${cx + 18},171 L${cx + 15},205 L${cx + 6.5},205 L${cx + 4},170 L${cx + 2},139 L${cx - 2},139 L${cx - 4},170 L${cx - 6.5},205 L${cx - 15},205 L${cx - 18},171 L${cx - 21},138 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.7"/>
      <!-- Feet -->
      <ellipse cx="${cx - 11}" cy="209" rx="9" ry="4.4" fill="url(#anatMuscleDeep)" stroke="#374151" stroke-width="0.6"/>
      <ellipse cx="${cx + 11}" cy="209" rx="9" ry="4.4" fill="url(#anatMuscleDeep)" stroke="#374151" stroke-width="0.6"/>

      <!-- Sculpted Non-Active Muscle Groups (Cold Silver / Slate Shading) -->
      <!-- Pectorals -->
      <path d="M${cx - 18},63 Q${cx - 9},60 ${cx - 1.5},64 L${cx - 1.5},79 Q${cx - 10},81 ${cx - 18},76 Z" fill="url(#anatMuscleCool)"/>
      <path d="M${cx + 18},63 Q${cx + 9},60 ${cx + 1.5},64 L${cx + 1.5},79 Q${cx + 10},81 ${cx + 18},76 Z" fill="url(#anatMuscleCool)"/>
      <!-- Deltoids -->
      <ellipse cx="${cx - 23}" cy="66" rx="5.2" ry="7.5" transform="rotate(14 ${cx - 23} 66)" fill="url(#anatMuscleCool)"/>
      <ellipse cx="${cx + 23}" cy="66" rx="5.2" ry="7.5" transform="rotate(-14 ${cx + 23} 66)" fill="url(#anatMuscleCool)"/>
      <!-- Abs (Rectus Abdominis 6-segment shading) -->
      <rect x="${cx - 8.5}" y="82" width="7.2" height="9" rx="2.5" fill="url(#anatMuscleCool)"/>
      <rect x="${cx + 1.3}" y="82" width="7.2" height="9" rx="2.5" fill="url(#anatMuscleCool)"/>
      <rect x="${cx - 8.2}" y="93" width="6.9" height="9" rx="2.5" fill="url(#anatMuscleCool)"/>
      <rect x="${cx + 1.3}" y="93" width="6.9" height="9" rx="2.5" fill="url(#anatMuscleCool)"/>
      <rect x="${cx - 7.8}" y="104" width="6.5" height="10" rx="2.5" fill="url(#anatMuscleCool)"/>
      <rect x="${cx + 1.3}" y="104" width="6.5" height="10" rx="2.5" fill="url(#anatMuscleCool)"/>
      <!-- Obliques -->
      <path d="M${cx - 17},82 L${cx - 10},84 L${cx - 9.5},113 L${cx - 16.5},110 Z" fill="url(#anatMuscleDeep)" opacity="0.72"/>
      <path d="M${cx + 17},82 L${cx + 10},84 L${cx + 9.5},113 L${cx + 16.5},110 Z" fill="url(#anatMuscleDeep)" opacity="0.72"/>
      <!-- Quads -->
      <path d="M${cx - 18},131 Q${cx - 12},127 ${cx - 5},132 L${cx - 5.5},166 Q${cx - 11.5},170 ${cx - 16.5},165 Z" fill="url(#anatMuscleCool)"/>
      <path d="M${cx + 18},131 Q${cx + 12},127 ${cx + 5},132 L${cx + 5.5},166 Q${cx + 11.5},170 ${cx + 16.5},165 Z" fill="url(#anatMuscleCool)"/>
      <!-- Shins (Tibialis) -->
      <path d="M${cx - 15.5},176 Q${cx - 11},174 ${cx - 7},177 L${cx - 8},201 L${cx - 13.5},201 Z" fill="url(#anatMuscleDeep)" opacity="0.78"/>
      <path d="M${cx + 15.5},176 Q${cx + 11},174 ${cx + 7},177 L${cx + 8},201 L${cx + 13.5},201 Z" fill="url(#anatMuscleDeep)" opacity="0.78"/>

      <!-- Skeletal & Joint Reference Lines -->
      <line x1="${cx}" y1="58" x2="${cx}" y2="122" stroke="#E5E7EB" stroke-width="0.9" opacity="0.55"/>
      <path d="M${cx - 18},60 Q${cx},63 ${cx + 18},60" fill="none" stroke="#E5E7EB" stroke-width="1.1" opacity="0.65"/>
      <path d="M${cx - 15},80 Q${cx},84 ${cx + 15},80" fill="none" stroke="#D1D5DB" stroke-width="0.8" stroke-dasharray="2 1.5" opacity="0.55"/>
      <path d="M${cx - 16},117 L${cx},129 L${cx + 16},117" fill="none" stroke="#E5E7EB" stroke-width="0.9" opacity="0.6"/>
      <!-- Patella (Knee) rings -->
      <ellipse cx="${cx - 11}" cy="171" rx="4.2" ry="3.6" fill="none" stroke="#E5E7EB" stroke-width="0.9" opacity="0.7"/>
      <ellipse cx="${cx + 11}" cy="171" rx="4.2" ry="3.6" fill="none" stroke="#E5E7EB" stroke-width="0.9" opacity="0.7"/>
      ${jointDot(cx - 21, 63, 1.8)}${jointDot(cx + 21, 63, 1.8)}
      ${jointDot(cx - 28, 89, 1.5)}${jointDot(cx + 28, 89, 1.5)}
      ${jointDot(cx - 11, 204, 1.5)}${jointDot(cx + 11, 204, 1.5)}
    </g>
  `;
}

function backAnatomySilhouette(cx) {
  return `
    <g class="anat-figure">
      <ellipse cx="${cx}" cy="214" rx="28" ry="4" fill="#000000" opacity="0.16"/>
      <ellipse cx="${cx}" cy="34" rx="11.5" ry="13.5" fill="url(#anatHeadGrad)" stroke="#374151" stroke-width="0.7"/>
      <rect x="${cx - 4.5}" y="46" width="9" height="9" rx="3.5" fill="url(#anatBodyBase)"/>
      <!-- Base Body -->
      <path d="M${cx - 24},61 Q${cx},52 ${cx + 24},61 L${cx + 20},98 L${cx + 18},119 Q${cx},128 ${cx - 18},119 L${cx - 20},98 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.7"/>
      <!-- Arms -->
      <path d="M${cx - 24},62 Q${cx - 31},68 ${cx - 30},84 L${cx - 34},114 Q${cx - 32},120 ${cx - 26},116 L${cx - 22},90 L${cx - 19},78 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.6"/>
      <path d="M${cx + 24},62 Q${cx + 31},68 ${cx + 30},84 L${cx + 34},114 Q${cx + 32},120 ${cx + 26},116 L${cx + 22},90 L${cx + 19},78 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.6"/>
      <!-- Legs -->
      <path d="M${cx - 18},118 L${cx + 18},118 L${cx + 21},138 L${cx + 18},171 L${cx + 15},205 L${cx + 6.5},205 L${cx + 4},170 L${cx + 2},139 L${cx - 2},139 L${cx - 4},170 L${cx - 6.5},205 L${cx - 15},205 L${cx - 18},171 L${cx - 21},138 Z" fill="url(#anatBodyBase)" stroke="#374151" stroke-width="0.7"/>
      <ellipse cx="${cx - 11}" cy="209" rx="9" ry="4.4" fill="url(#anatMuscleDeep)" stroke="#374151" stroke-width="0.6"/>
      <ellipse cx="${cx + 11}" cy="209" rx="9" ry="4.4" fill="url(#anatMuscleDeep)" stroke="#374151" stroke-width="0.6"/>

      <!-- Sculpted Non-Active Back Muscle Groups -->
      <!-- Trapezius -->
      <path d="M${cx - 10},53 Q${cx},56 ${cx + 10},53 L${cx + 19},66 L${cx},94 L${cx - 19},66 Z" fill="url(#anatMuscleCool)"/>
      <!-- Rear Delts -->
      <ellipse cx="${cx - 23}" cy="67" rx="5.2" ry="7.2" transform="rotate(14 ${cx - 23} 67)" fill="url(#anatMuscleDeep)"/>
      <ellipse cx="${cx + 23}" cy="67" rx="5.2" ry="7.2" transform="rotate(-14 ${cx + 23} 67)" fill="url(#anatMuscleDeep)"/>
      <!-- Lats (Wing shape) -->
      <path d="M${cx - 20},74 L${cx - 6},84 L${cx - 7},114 L${cx - 17},108 Z" fill="url(#anatMuscleDeep)" opacity="0.82"/>
      <path d="M${cx + 20},74 L${cx + 6},84 L${cx + 7},114 L${cx + 17},108 Z" fill="url(#anatMuscleDeep)" opacity="0.82"/>
      <!-- Erector Spinae columns -->
      <rect x="${cx - 6}" y="82" width="4.8" height="34" rx="2.2" fill="url(#anatMuscleCool)"/>
      <rect x="${cx + 1.2}" y="82" width="4.8" height="34" rx="2.2" fill="url(#anatMuscleCool)"/>
      <!-- Glutes -->
      <path d="M${cx - 18},121 Q${cx - 9},117 ${cx - 1},122 L${cx - 1},142 Q${cx - 10},147 ${cx - 18},141 Z" fill="url(#anatMuscleCool)"/>
      <path d="M${cx + 18},121 Q${cx + 9},117 ${cx + 1},122 L${cx + 1},142 Q${cx + 10},147 ${cx + 18},141 Z" fill="url(#anatMuscleCool)"/>
      <!-- Hamstrings -->
      <path d="M${cx - 17},144 L${cx - 5.5},144 L${cx - 6},172 Q${cx - 11},175 ${cx - 16},172 Z" fill="url(#anatMuscleCool)"/>
      <path d="M${cx + 17},144 L${cx + 5.5},144 L${cx + 6},172 Q${cx + 11},175 ${cx + 16},172 Z" fill="url(#anatMuscleCool)"/>
      <!-- Calves (Gastrocnemius twin bellies) -->
      <path d="M${cx - 16.5},178 Q${cx - 11.5},174 ${cx - 6.5},178 L${cx - 8},196 Q${cx - 11.5},199 ${cx - 15},196 Z" fill="url(#anatMuscleCool)"/>
      <path d="M${cx + 16.5},178 Q${cx + 11.5},174 ${cx + 6.5},178 L${cx + 8},196 Q${cx + 11.5},199 ${cx + 15},196 Z" fill="url(#anatMuscleCool)"/>

      <!-- Spine Vertebrae & Scapula Skeletal Reference -->
      <line x1="${cx}" y1="53" x2="${cx}" y2="128" stroke="#E5E7EB" stroke-width="1" stroke-dasharray="2.5 2.5" opacity="0.72"/>
      <polygon points="${cx - 17},68 ${cx - 6},66 ${cx - 8},84" fill="none" stroke="#E5E7EB" stroke-width="0.75" opacity="0.48"/>
      <polygon points="${cx + 17},68 ${cx + 6},66 ${cx + 8},84" fill="none" stroke="#E5E7EB" stroke-width="0.75" opacity="0.48"/>
      <path d="M${cx - 15},119 Q${cx},113 ${cx + 15},119" fill="none" stroke="#E5E7EB" stroke-width="0.9" opacity="0.58"/>
      ${jointDot(cx - 21, 63, 1.8)}${jointDot(cx + 21, 63, 1.8)}
      ${jointDot(cx - 11, 173, 1.6)}${jointDot(cx + 11, 173, 1.6)}
      ${jointDot(cx - 11, 204, 1.5)}${jointDot(cx + 11, 204, 1.5)}
    </g>
  `;
}

export function renderDetailedMuscleSVG(exercise) {
  const keys = (exercise.muscles || ['core']).filter((k) => MUSCLE_META[k]);
  const active = keys.length > 0 ? keys : ['core'];

  const shapesSvg = active.map((k) => {
    const m = MUSCLE_META[k];
    return m.shapes
      .map(
        (d) => `
          <path class="muscle-fiber-3d" d="${d}" fill="url(#anatActiveGrad)" filter="url(#anatGlow)"/>
          <path d="${d}" fill="url(#muscleStriation)" stroke="#FFD5CF" stroke-width="0.65" opacity="0.88"/>
        `
      )
      .join('');
  }).join('');

  // Render clean callout labels with collision avoidance so pills never overlap
  const placed = { left: [], right: [] };
  const badges = active.slice(0, 3).map((k) => {
    const m = MUSCLE_META[k];
    const isRight = m.tx > 160;
    const lane = isRight ? placed.right : placed.left;
    const bx = isRight ? 230 : 6;
    let by = Math.max(30, Math.min(186, m.ty));
    for (const prevY of lane) {
      if (Math.abs(by - prevY) < 25) {
        by = prevY + 25;
      }
    }
    by = Math.max(30, Math.min(196, by));
    lane.push(by);

    const lineEndX = Math.max(4, Math.min(316, m.lx));
    const pillEdgeX = isRight ? bx : bx + 84;
    return `
      <g class="muscle-callout">
        <line x1="${lineEndX}" y1="${m.ly}" x2="${pillEdgeX}" y2="${by}" stroke="#E84C3D" stroke-width="1.4" stroke-dasharray="2.5 2"/>
        <circle cx="${lineEndX}" cy="${m.ly}" r="3.4" fill="#FF7A6D" stroke="#FFFFFF" stroke-width="0.9"/>
        <rect x="${bx}" y="${by - 10}" width="84" height="20" rx="10" fill="url(#anatActiveGrad)" stroke="rgba(255,255,255,0.4)" stroke-width="0.8"/>
        <text x="${bx + 42}" y="${by + 3.5}" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="800">${m.label}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="demo-svg" viewBox="0 0 320 230" aria-label="${exercise.name} 发力肌肉解剖图">
      ${anatomicalDefs()}
      <text x="86" y="16" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5" font-weight="800" letter-spacing="0.06em">正面 FRONT</text>
      <text x="234" y="16" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5" font-weight="800" letter-spacing="0.06em">背面 BACK</text>
      ${frontAnatomySilhouette(86)}
      ${backAnatomySilhouette(234)}
      ${shapesSvg}
      ${badges}
    </svg>
  `;
}

export function getMuscleLabelList(exercise) {
  return (exercise.muscles || [])
    .map((k) => (MUSCLE_META[k] ? MUSCLE_META[k].label : null))
    .filter(Boolean);
}
