const vertexShader = `
void main() {
  gl_Position = vec4(position, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform vec3  uColor;
uniform vec2  uResolution;
uniform float uWaveHeight;
uniform float uTime;
uniform float uPixelSize;

uniform int   uShapeType;
const int SHAPE_DIAMOND  = 0;

out vec4 fragColor;

float Bayer2(vec2 a) {
    a = floor(a);
    return fract(a.x / 2. + a.y * a.y * .75);
}

#define Bayer4(a) (Bayer2(.5*(a))*0.25 + Bayer2(a))
#define Bayer8(a) (Bayer4(.5*(a))*0.25 + Bayer2(a))

#define FBM_LACUNARITY  1.5
#define FBM_GAIN        0.7
#define FBM_SCALE       3.0

float hash11(float n) { return fract(sin(n)*43758.5453); }

float vnoise(vec3 p)
{
    vec3 ip = floor(p);
    vec3 fp = fract(p);

    float n000 = hash11(dot(ip + vec3(0.0,0.0,0.0), vec3(1.0,57.0,113.0)));
    float n100 = hash11(dot(ip + vec3(1.0,0.0,0.0), vec3(1.0,57.0,113.0)));
    float n010 = hash11(dot(ip + vec3(0.0,1.0,0.0), vec3(1.0,57.0,113.0)));
    float n110 = hash11(dot(ip + vec3(1.0,1.0,0.0), vec3(1.0,57.0,113.0)));
    float n001 = hash11(dot(ip + vec3(0.0,0.0,1.0), vec3(1.0,57.0,113.0)));
    float n101 = hash11(dot(ip + vec3(1.0,0.0,1.0), vec3(1.0,57.0,113.0)));
    float n011 = hash11(dot(ip + vec3(0.0,1.0,1.0), vec3(1.0,57.0,113.0)));
    float n111 = hash11(dot(ip + vec3(1.0,1.0,1.0), vec3(1.0,57.0,113.0)));

    vec3 w = fp*fp*fp*(fp*(fp*6.0-15.0)+10.0);

    float x00 = mix(n000, n100, w.x);
    float x10 = mix(n010, n110, w.x);
    float x01 = mix(n001, n101, w.x);
    float x11 = mix(n011, n111, w.x);

    float y0  = mix(x00, x10, w.y);
    float y1  = mix(x01, x11, w.y);

    return mix(y0, y1, w.z) * 2.0 - 1.0;
}

float fbm2(vec2 uv, float t)
{
    vec3 p   = vec3(uv * FBM_SCALE, t);
    float amp  = 1.;
    float freq = 1.;
    float sum  = 1.;

    for (int i = 0; i < FBM_OCTAVES; ++i)
    {
        sum  += amp * vnoise(p * freq);
        freq *= FBM_LACUNARITY;
        amp  *= FBM_GAIN;
    }

    return sum * 0.5 + 0.5;
}

float maskDiamond(vec2 p, float cov) {
    float r = sqrt(cov) * 0.564;
    return step(abs(p.x - 0.49) + abs(p.y - 0.49), r);
}

void main() {
    float pixelSize = uPixelSize;
    vec2 fragCoord = gl_FragCoord.xy - uResolution * .5;

    vec2 pixelId = floor(fragCoord / pixelSize);

    float cellPixelSize =  2. * pixelSize;
    vec2 cellId = floor(fragCoord / cellPixelSize);

    vec2 cellCoord = cellId * cellPixelSize;
    vec2 uv = cellCoord / uWaveHeight;

    float feed = fbm2(uv, uTime * 0.15) - 0.35;
    float bayer = Bayer8(fragCoord / uPixelSize) - 0.5;
    float bw    = step(0.5, feed + bayer);

    float coverage = bw;
    float M;
    
    if (uShapeType == SHAPE_DIAMOND) {
        // Create diamond patterns instead of individual diamonds
        // by scaling up the pixel grid to form diamond formations
        vec2 diamondGridUV = fract(pixelId / 2.0);
        
        // Create diamond-shaped cluster pattern
        float diamondPattern = abs(diamondGridUV.x - 0.5) + abs(diamondGridUV.y - 0.5);
        M = maskDiamond(diamondGridUV, coverage) * step(diamondPattern, 0.7);
    } else {
        M = coverage;
    }

    vec3 color = uColor;
    fragColor = vec4(color, M);
}
`;

async function createField(bg, onContextChange, waveReference) {
  const compact = matchMedia('(pointer: coarse)').matches;
  const pixelBudget = compact ? 90_000 : 240_000;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: false, antialias: false, depth: false, stencil: false,
  });
  if (!context) return null;

  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(1);
  renderer.setClearAlpha(0);

  // The shader writes directly to the display buffer, so use the CSS color in sRGB.
  const ink = new THREE.Color(getComputedStyle(bg).color).convertLinearToSRGB();
  const uniforms = {
    uResolution: { value: new THREE.Vector2() },
    uWaveHeight: { value: 1 },
    uTime: { value: 0 },
    uColor: { value: ink },
    uShapeType: { value: bg.dataset.shape === 'diamond' ? 0 : 1 },
    uPixelSize: { value: Number.parseFloat(bg.dataset.pixelSize) || 4 },
  };
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    defines: { FBM_OCTAVES: compact ? 3 : 6 },
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  bg.appendChild(canvas);
  canvas.addEventListener('webglcontextlost', () => {
    bg.classList.remove('is-live');
    onContextChange();
  });
  canvas.addEventListener('webglcontextrestored', onContextChange);

  function resize() {
    const width = bg.clientWidth;
    const height = bg.clientHeight;
    if (!width || !height) return false;
    const scale = Math.max(compact ? 3 : 2, Math.ceil(Math.sqrt(width * height / pixelBudget)));
    const bufferWidth = Math.max(1, Math.floor(width / scale));
    const bufferHeight = Math.max(1, Math.floor(height / scale));
    // Translate the reference field's CSS height into this canvas's buffer pixels.
    const referenceHeight = waveReference?.clientHeight || height;
    uniforms.uWaveHeight.value = bufferHeight * (referenceHeight / height);
    if (uniforms.uResolution.value.x !== bufferWidth || uniforms.uResolution.value.y !== bufferHeight) {
      renderer.setSize(bufferWidth, bufferHeight, false);
      uniforms.uResolution.value.set(bufferWidth, bufferHeight);
    }
    return true;
  }

  return {
    canvas,
    context,
    resize,
    render(time) {
      uniforms.uTime.value = time;
      renderer.render(scene, camera);
      if (!context.isContextLost()) bg.classList.add('is-live');
    },
  };
}

function mountDither(bg, { stats = null, waveReference = null } = {}) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = !('IntersectionObserver' in window);
  let field;
  let initializing = false;
  let needsResize = true;
  let frameId = null;
  let lastDraw = null;
  let time = 0;

  function frame(now) {
    frameId = requestAnimationFrame(frame);
    if (needsResize) {
      if (!field.resize()) return;
      needsResize = false;
    }
    if (lastDraw !== null) time += (now - lastDraw) / 1000;
    lastDraw = now;
    const measure = stats && !stats.hidden;
    const start = measure ? performance.now() : 0;
    field.render(time);
    if (measure) stats.record(now, performance.now() - start, field.canvas);
  }

  function sync() {
    const intro = document.documentElement.classList.contains('logo-intro');
    const shouldRun = inView && !bg.hidden && !document.hidden && !reducedMotion.matches && !intro;
    if (!shouldRun || field?.context.isContextLost()) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      lastDraw = null;
      if (reducedMotion.matches) bg.classList.remove('is-live');
      stats?.reset('Dither: paused');
      return;
    }
    if (field) {
      if (frameId === null) frameId = requestAnimationFrame(frame);
    } else if (!initializing) {
      initializing = true;
      createField(bg, sync, waveReference).then((result) => {
        if (!result) {
          stats?.reset('Dither: static (WebGL 2 unavailable)');
          return;
        }
        field = result;
        sync();
      }).catch((error) => {
        stats?.reset('Dither: static (initialization failed)');
        console.warn('Could not initialize the dither field:', error);
      });
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.01;
      sync();
    }, { threshold: 0.01 }).observe(bg);
  }
  const invalidateSize = () => { needsResize = true; };
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(invalidateSize);
    observer.observe(bg);
    if (waveReference) observer.observe(waveReference);
  } else {
    window.addEventListener('resize', invalidateSize);
  }
  new MutationObserver(() => {
    invalidateSize();
    sync();
  }).observe(bg, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('talson-logo-ready', sync);
  reducedMotion.addEventListener('change', sync);
  sync();
}

function createStats() {
  const panel = document.createElement('div');
  panel.id = 'dither-stats';
  panel.hidden = true;
  panel.style.cssText = `
    position: fixed;
    top: 10px;
    left: 10px;
    background: rgba(0, 0, 0, 0.7);
    color: #0f0;
    font: 12px/1.4 monospace;
    padding: 8px;
    z-index: 9999;
    white-space: pre;
  `;
  document.body.appendChild(panel);
  let frames = 0;
  let startedAt = null;

  function reset(message) {
    frames = 0;
    startedAt = null;
    panel.textContent = message;
  }

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 's') {
      panel.hidden = !panel.hidden;
      frames = 0;
      startedAt = null;
    }
    if (key === 'm') {
      const marquee = document.querySelector('[data-tech-stack-marquee]');
      if (marquee) marquee.style.display = marquee.style.display === 'none' ? 'block' : 'none';
    }
    if (key === 'a') {
      document.querySelectorAll('[style*="will-change"]').forEach((el) => {
        el.style.willChange = el.style.willChange === 'none' ? 'opacity, transform' : 'none';
      });
    }
  });

  return {
    get hidden() { return panel.hidden; },
    reset,
    record(now, cpuMs, canvas) {
      if (startedAt === null) startedAt = now;
      else frames++;
      const elapsed = now - startedAt;
      if (elapsed < 1000) return;
      panel.textContent = [
        `Dither: ${Math.round(frames * 1000 / elapsed)} FPS`,
        `CPU submit: ${cpuMs.toFixed(2)}ms`,
        `Buffer: ${canvas.width} × ${canvas.height}`,
      ].join('\n');
      startedAt = now;
      frames = 0;
    },
  };
}

const aboutDither = document.getElementById('about-dither');
if (aboutDither) mountDither(aboutDither, { stats: createStats() });
const contactDither = document.getElementById('contact-dither');
if (contactDither) mountDither(contactDither, { waveReference: aboutDither });
