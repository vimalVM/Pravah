import {
  ExtrudeGeometry,
  Group,
  AmbientLight,
  DirectionalLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Path,
  PerspectiveCamera,
  Scene,
  Shape,
  ShapeGeometry,
  Vector2,
  WebGLRenderer,
} from 'three';
import { LOGO_DATA, LOGO_SHADOW_OFFSET } from '../lib/logo-data';

function toPath<T extends Shape | Path>(
  points: readonly (readonly [number, number])[],
  Ctor: new (pts: Vector2[]) => T,
): T {
  return new Ctor(points.map(([x, y]) => new Vector2(x, y)));
}

function showFallback(container: HTMLElement): void {
  const alt = document.createElement('p');
  alt.className = 'logo-3d__alt';
  alt.setAttribute('lang', 'hi');
  alt.textContent = 'प्रवाह';
  container.replaceChildren(alt);
}

function mountLogo3D(root: HTMLElement): void {
  if (root.dataset.mounted === 'true') return;
  root.dataset.mounted = 'true';

  const stage = root.querySelector<HTMLElement>('[data-logo-stage]') ?? root;

  try {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    stage.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 1, 8000);
    const logo = new Group();
    scene.add(logo);

    const face = new MeshBasicMaterial({ color: 0xffffff });
    const side = new MeshLambertMaterial({ color: 0xd9c4c6 });
    const ink = new MeshBasicMaterial({ color: 0x1f1f1f });

    scene.add(new AmbientLight(0xffffff, 0.45));
    const keyLight = new DirectionalLight(0xfda1af, 1);
    keyLight.position.set(-1, 0.6, 0.8);
    scene.add(keyLight);

    const parts = LOGO_DATA.map(([outer, holes]) => {
      const shape = toPath(outer, Shape);
      shape.holes = holes.map((hole) => toPath(hole, Path));
      const geometry = new ExtrudeGeometry(shape, { depth: 6, bevelEnabled: false });
      geometry.translate(0, 0, -3);

      const group = new Group();
      group.add(new Mesh(geometry, [face, side]));

      const shadow = new Mesh(new ShapeGeometry(shape), ink);
      shadow.position.set(LOGO_SHADOW_OFFSET.x, LOGO_SHADOW_OFFSET.y, -12);
      group.add(shadow);

      logo.add(group);
      return group;
    });

    const resize = () => {
      const w = root.clientWidth || 1;
      const h = root.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const t = Math.tan(MathUtils.degToRad(15));
      camera.position.z = Math.max(440 / (t * camera.aspect), 200 / t);
      camera.updateProjectionMatrix();
    };
    resize();

    let px = 0;
    let py = 0;
    const onPointerMove = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onPointerLeave = () => {
      px = 0;
      py = 0;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let start: number | null = null;
    let rafId: number | null = null;
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const renderFrame = (now: number) => {
      rafId = null;
      if (!isVisible || !isTabVisible) return;

      if (start === null) start = now;
      const t = (now - start) / 1000;

      // Exact approved intro fly-in animation from pravah-logo-3d.html
      parts.forEach((m, i) => {
        const k = Math.min(Math.max((t - i * 0.18) / 1.4, 0), 1);
        const e = 1 - Math.pow(1 - k, 4);
        m.visible = k > 0;
        m.position.set((e - 1) * 380, Math.sin(k * Math.PI) * 70, (e - 1) * 260);
        m.rotation.y = (1 - e) * -1.7;
      });

      // Continuous liquid sway + responsive pointer tilt
      const ry = Math.sin(t * 0.75) * 0.14 + px * 0.22;
      const rx = Math.sin(t * 0.5) * 0.04 + py * 0.12;
      logo.rotation.y += (ry - logo.rotation.y) * 0.06;
      logo.rotation.x += (rx - logo.rotation.x) * 0.06;

      renderer.render(scene, camera);
      if (!root.classList.contains('is-ready')) {
        root.classList.add('is-ready');
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const ensureLoop = () => {
      if (isVisible && isTabVisible && rafId === null) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const replay = () => {
      start = null;
      ensureLoop();
    };

    root.addEventListener('click', replay);
    root.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        replay();
      }
    });

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          ensureLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 },
    );
    visibilityObserver.observe(root);

    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        ensureLoop();
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    // Kick off immediately so the approved 3D intro plays right away on load
    ensureLoop();
  } catch {
    showFallback(root);
  }
}

function initAllLogos(): void {
  document.querySelectorAll<HTMLElement>('[data-logo-3d]').forEach((root) => {
    mountLogo3D(root);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAllLogos, { once: true });
} else {
  initAllLogos();
}
