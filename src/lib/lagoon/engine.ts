import { need, $, $$, isWide, loadFont } from '../dom';
import { clamp, mix } from '../math';
import { still } from '../motion/motion';
import { createSignal } from '../store';
import { clampHour, forcedHour, HOUR_KEY, lagosHour, orbX, skyLayout, timeText } from './clock';
import { loadBoat } from './danfo';
import { addGrain } from './grain';
import { applyTheme, type Palette } from './palette';
import { FrameGovernor } from './quality';
import { Scene } from './scene';
import { drawSky } from './sky';
import { Skyline } from './skyline';

/** Five in a row and the drums start. Beats are seconds within a bar. */
const BEATS = [0, 0.34, 0.56, 0.72];
const BAR = 1.05;
const BARS = 3;

/**
 * Runs the homepage's two canvases, the lettering, the sun and the career road from a single
 * requestAnimationFrame loop. React mounts it, disposes it and otherwise stays out of the way.
 */
export class LagoonEngine {
  readonly hero: HTMLElement;
  readonly sea: Scene;
  readonly sea2: Scene;
  readonly events = {
    /** The visitor pulled the sky back past first light. */
    dawn: createSignal(),
    /** The dial reached, or left, its last stop. */
    midnight: createSignal<boolean>(),
    /** The boat touched the far left edge of the bay. */
    fault: createSignal(),
  };
  palette: Palette;
  hour: number;

  private readonly home: HTMLElement;
  private readonly orb: HTMLElement;
  private readonly controls: HTMLElement;
  private readonly skyline: Skyline;
  private readonly road: HTMLElement;
  private readonly roadBus: HTMLElement;
  private readonly stops: HTMLElement[];
  private readonly contact: HTMLElement;
  private readonly governor = new FrameGovernor();
  private readonly teardown = new AbortController();
  private readonly cleanups: Array<() => void> = [];
  private goal: number;
  private live: boolean;
  private HW = innerWidth;
  private HH = innerHeight;
  private frameId = 0;
  private previous: number | null = null;
  private elapsed = 0;
  private heroVisible = true;
  private roadVisible = false;
  private atFoot = false;
  private waiting = 0;
  private roadX: number | null = null;
  private drumsFrom = -1;
  private drumsTo = -1;
  private seekingDawn = false;
  private dawnLit = false;
  private controlWidth = 0;
  private disposed = false;

  constructor(home: HTMLElement) {
    this.home = home;
    this.hero = need('.hero', home);
    this.orb = need('#orb', home);
    this.controls = need('#busctl', home);
    this.skyline = new Skyline(need('#skyline', home));
    this.road = need('#road', home);
    this.roadBus = need('.roadbus', this.road);
    this.stops = $$('li', this.road);
    this.contact = need('#contact', home);
    this.sea = new Scene(need<HTMLCanvasElement>('#sea', home), { horizon: 0.6, busX: 0.295 });
    this.sea2 = new Scene(need<HTMLCanvasElement>('#sea2', home), {
      horizon: 0.65,
      busX: 0.72,
      busScale: 0.82,
    });
    const forced = forcedHour();
    this.live = forced === null;
    this.goal = clampHour(forced ?? lagosHour());
    this.hour = this.goal;
    this.palette = applyTheme(this.hour);
    this.cleanups.push(addGrain(this.hero), addGrain(this.contact));
  }

  /** Resolves once the first complete frame has replaced the server-painted scene. */
  async start() {
    this.listen();
    await Promise.all([loadFont('900 100px Anybody', 'TONI'), loadBoat()]);
    if (this.disposed) return;
    this.layout();
    this.hero.classList.add('live');
    this.cleanups.push(still.subscribe(() => this.settle()));
    // Paused while the font was on its way.
    if (still.get() && this.hour !== this.goal) this.settle();
    this.observe();
    this.wake();
    // Any late font can change section heights and the measured lettering.
    void document.fonts.ready.then(() => !this.disposed && still.get() && this.layout());
  }

  dispose() {
    this.disposed = true;
    this.rememberHour();
    cancelAnimationFrame(this.frameId);
    this.teardown.abort();
    for (const cleanup of this.cleanups) cleanup();
    document.documentElement.classList.remove('joy');
  }

  /* ---------- light ---------- */

  setHour(hour: number, { live = false, immediate = false } = {}) {
    this.live = live;
    this.goal = clamp(hour, 5, 23);
    this.seekingDawn = !live && this.goal <= 6;
    this.events.midnight.emit(!live && this.goal === 23);
    if (still.get() || immediate || !this.heroVisible || Math.abs(this.goal - this.hour) < 0.01) {
      this.hour = this.goal;
      this.paint();
      if (!this.frameId) this.draw(0);
    } else this.wake();
  }

  followLagos() {
    const url = new URL(location.href);
    if (url.searchParams.has('h')) {
      url.searchParams.delete('h');
      history.replaceState(history.state, '', url);
    }
    this.setHour(clampHour(lagosHour()), { live: true });
  }

  forgetDawn() {
    this.dawnLit = false;
  }

  private rememberHour = () => {
    try {
      if (this.live) sessionStorage.removeItem(HOUR_KEY);
      else sessionStorage.setItem(HOUR_KEY, String(this.goal));
    } catch {}
  };

  get sunX() {
    return orbX(this.hour, isWide()) * this.HW;
  }

  private paint() {
    const { orb, hour } = this;
    this.palette = applyTheme(hour);
    const { dark } = this.palette;
    const wide = isWide();
    const x = this.sunX;
    const layout = skyLayout(hour, wide, this.HH);
    const y = this.HH * layout.y;
    orb.style.transform = `translate(${x}px,${y}px)`;
    orb.classList.toggle('moon', dark);
    orb.classList.toggle('left', layout.left);
    orb.classList.toggle('flock-right', layout.flockRight);
    need('.instruction span', orb).textContent = dark ? 'Drag the moon' : 'Drag the sun';
    const shown = timeText(this.live ? lagosHour() : hour);
    orb.setAttribute('aria-valuetext', shown + ' Lagos time');
    orb.setAttribute('aria-valuenow', hour.toFixed(2));
    need('#clock time', this.home).textContent = shown;
    need('#now', this.home).hidden = this.live;
    drawSky(need<HTMLCanvasElement>('#air', this.home), this.palette, x, y);
    if (hour > 6.3) this.dawnLit = false;
    if (this.seekingDawn && !this.dawnLit && hour <= 6.05) {
      this.dawnLit = true;
      this.seekingDawn = false;
      this.events.dawn.emit();
    }
  }

  /* ---------- boat ---------- */

  /** Smallest centre position, as a fraction, that keeps the whole hull on screen. */
  get boatMargin() {
    return (this.sea.busW / this.HW) * 0.59;
  }

  steerTo(fraction: number, jump = false) {
    const margin = this.boatMargin;
    this.sea.options.busX = clamp(fraction, margin, 1 - margin);
    if (jump) this.sea.busX = this.sea.options.busX;
    if (this.sea.options.busX === margin) this.events.fault.emit();
  }

  get atLeftEdge() {
    return this.sea.options.busX <= this.boatMargin + 0.001;
  }

  hop(velocity: number, ripple = 0) {
    if (still.get()) return;
    this.sea.hopV = velocity;
    if (ripple) this.sea.splash(this.sea.busX * this.HW, this.sea.rows[10], ripple);
  }

  startDrums() {
    const now = performance.now();
    if (now < this.drumsTo) return false;
    this.drumsFrom = now + 550;
    this.drumsTo = this.drumsFrom + BAR * BARS * 1000;
    const root = document.documentElement;
    root.classList.add('joy');
    setTimeout(() => root.classList.remove('joy'), BAR * BARS * 1000 + 550);
    return true;
  }

  private feel(now: number, dt: number) {
    const { sea } = this;
    const on = now > this.drumsFrom && now < this.drumsTo;
    sea.joy += ((on ? 1 : 0) - sea.joy) * Math.min(1, dt * 5);
    let beat = 0;
    if (on) {
      const p = ((now - this.drumsFrom) / 1000) % BAR;
      BEATS.forEach((at, i) => {
        if (p >= at) beat = Math.max(beat, Math.exp(-(p - at) * 9) * (i ? 0.6 : 1));
      });
    }
    sea.beat = beat;
    const disc = this.orb.firstElementChild as HTMLElement;
    disc.style.scale = on || sea.joy > 0.02 ? (1 + beat * 0.22).toFixed(3) : '';
  }

  /** The real buttons follow the drawn boat, so a pointer or a screen reader can reach them. */
  private placeControls() {
    const { pose, hop } = this.sea;
    if (!pose) return;
    const { bx, w, h, y0, y1, ang } = pose;
    const style = this.controls.style;
    if (this.controlWidth !== w) {
      style.width = w + 'px';
      style.height = h + 'px';
      this.controlWidth = w;
    }
    style.transform = `translate(${bx - w / 2}px,${(y0 + y1) / 2 - h * 0.784 - hop}px) rotate(${ang}rad)`;
  }

  private updateRoad() {
    const box = this.road.getBoundingClientRect();
    if (box.top >= this.HH || box.bottom <= 0) return;
    const p = clamp((this.HH * 0.92 - box.top) / (this.HH * 0.8));
    const width = this.roadBus.offsetWidth;
    const target = -width * 0.7 + p * (innerWidth - width * 0.55);
    const x = this.roadX === null || still.get() ? target : this.roadX + (target - this.roadX) * 0.1;
    this.roadX = x;
    this.roadBus.style.transform = `translate(${x.toFixed(1)}px, ${still.get() ? 0 : (Math.sin(x * 0.07) * 1.3).toFixed(2)}px)`;
    const columns = isWide() ? 6 : 3;
    this.stops.forEach((stop, i) =>
      stop.classList.toggle('on', x + width * 0.8 > (innerWidth * (i % columns)) / columns || p > 0.98),
    );
  }

  /* ---------- frames ---------- */

  draw(dt: number) {
    if (this.heroVisible) {
      if (!still.get()) {
        this.feel(performance.now(), dt);
        this.skyline.move(this.elapsed, this.sea);
      }
      this.sea.draw(this.elapsed, dt, this.palette, this.sunX);
      this.placeControls();
    }
    if (this.roadVisible) this.updateRoad();
    if (this.atFoot) {
      this.waiting += dt;
      this.sea2.whale = still.get()
        ? 1
        : mix(this.sea2.whale, this.waiting > 5 ? 1 : 0, 1 - Math.exp(-dt * 1.7));
      this.sea2.draw(this.elapsed, dt, this.palette, this.sunX);
    }
  }

  private frame = (ms: number) => {
    this.frameId = 0;
    const raw = this.previous === null ? 0 : (ms - this.previous) / 1000;
    const dt = Math.min(0.05, raw);
    this.elapsed += dt;
    this.previous = ms;
    if (this.goal !== this.hour) {
      this.hour = mix(this.hour, this.goal, 1 - Math.exp(-dt * 9));
      if (Math.abs(this.goal - this.hour) < 0.008) this.hour = this.goal;
      this.paint();
    }
    if ((this.heroVisible || this.atFoot) && this.governor.sample(raw)) {
      this.sea.quality = this.sea2.quality = this.governor.level;
      this.sea.resize();
      this.sea2.resize();
    }
    this.draw(dt);
    this.wake();
  };

  /** Runs the loop only while something on screen is moving. */
  wake = () => {
    const awake =
      !this.disposed &&
      !still.get() &&
      !document.hidden &&
      (this.heroVisible || this.atFoot || this.roadVisible || this.hour !== this.goal);
    if (awake && !this.frameId) this.frameId = requestAnimationFrame(this.frame);
    if (!awake) {
      cancelAnimationFrame(this.frameId);
      this.frameId = 0;
      this.previous = null;
    }
  };

  private settle() {
    if (still.get()) {
      this.hour = this.goal;
      this.sea.beat = this.sea.joy = this.sea.hop = this.sea.hopV = 0;
      this.drumsTo = -1;
      (this.orb.firstElementChild as HTMLElement).style.scale = '';
      this.paint();
      this.skyline.build(this.HH);
    } else this.skyline.wakeUntil(this.elapsed + 8);
    this.draw(0);
    this.wake();
  }

  private layout() {
    this.HW = innerWidth;
    this.HH = this.hero.clientHeight || innerHeight;
    this.sea.resize();
    this.sea2.resize();
    this.skyline.build(this.HH);
    // Keep the roof controls clear of the first-visit ticket on narrow phones.
    const limit = (this.sea.busW / this.HW) * (isWide() ? 0.6 : clamp(this.HW / 575, 0.55, 0.73));
    this.sea.options.busX = this.sea.busX = clamp(this.sea.options.busX, limit, 1 - limit);
    this.paint();
    this.draw(0);
  }

  /* ---------- input ---------- */

  private observe() {
    const watcher = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target === this.hero) this.heroVisible = isIntersecting;
        if (target === this.road) this.roadVisible = isIntersecting;
        if (target === this.contact) {
          this.atFoot = isIntersecting;
          if (!isIntersecting) this.waiting = this.sea2.whale = 0;
        }
      }
      this.draw(0);
      this.wake();
    });
    for (const node of [this.hero, this.road, this.contact]) watcher.observe(node);
    this.cleanups.push(() => watcher.disconnect());
  }

  private listen() {
    const { signal } = this.teardown;
    const { hero, orb, sea, skyline } = this;

    let resizeId = 0;
    addEventListener(
      'resize',
      () => {
        cancelAnimationFrame(resizeId);
        resizeId = requestAnimationFrame(() => !this.disposed && this.layout());
      },
      { signal },
    );
    document.addEventListener('visibilitychange', this.wake, { signal });
    addEventListener('pagehide', this.rememberHour, { signal });
    const tick = setInterval(() => this.live && this.followLagos(), 30_000);
    this.cleanups.push(() => clearInterval(tick));

    // Phones often fire a resize as their toolbar hides. The road and nav still need a redraw.
    let drag: { x: number; hour: number } | null = null;
    orb.addEventListener(
      'pointerdown',
      (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        orb.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, hour: this.hour };
        orb.focus({ preventScroll: true });
      },
      { signal },
    );
    orb.addEventListener(
      'pointermove',
      (e) => {
        if (!drag || !orb.hasPointerCapture(e.pointerId) || Math.abs(e.clientX - drag.x) < 1) return;
        const travel = (orbX(23, isWide()) - orbX(5, isWide())) * this.HW;
        this.setHour(drag.hour + (18 * (e.clientX - drag.x)) / travel, { immediate: true });
      },
      { signal },
    );
    orb.addEventListener('lostpointercapture', () => (drag = null), { signal });
    orb.addEventListener(
      'keydown',
      (e) => {
        const steps: Record<string, number> = {
          ArrowLeft: -0.5,
          ArrowDown: -0.5,
          ArrowRight: 0.5,
          ArrowUp: 0.5,
          PageUp: 3,
          PageDown: -3,
        };
        const step = steps[e.key];
        if (!step && e.key !== 'Home' && e.key !== 'End') return;
        e.preventDefault();
        this.setHour(step ? this.goal + step : e.key === 'Home' ? 5 : 23, { immediate: true });
      },
      { signal },
    );

    const onControl = (e: Event) => (e.target as Element).closest('a,button,[role=slider]') !== null;
    let lastTouch = 0;
    hero.addEventListener('pointerleave', () => skyline.leave(), { signal });
    hero.addEventListener(
      'pointermove',
      (e) => {
        const mouse = e.pointerType === 'mouse';
        skyline.pointer(e.clientX, mouse && e.clientY < this.HH * 0.68);
        if (still.get() || !mouse || onControl(e) || e.timeStamp - lastTouch < 230) return;
        const y = e.clientY - hero.getBoundingClientRect().top;
        if (y > sea.horizonY) {
          sea.splash(e.clientX, y, 0.26);
          lastTouch = e.timeStamp;
        }
      },
      { signal },
    );
    hero.addEventListener(
      'click',
      (e) => {
        if (onControl(e)) return;
        const y = e.clientY - hero.getBoundingClientRect().top;
        if (y < sea.horizonY) return;
        this.steerTo(e.clientX / this.HW, still.get());
        if (still.get()) this.draw(0);
        else sea.splash(e.clientX, y, 1.12);
      },
      { signal },
    );
    $('#horn', hero)?.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        this.steerTo(sea.options.busX + (e.key === 'ArrowLeft' ? -0.07 : 0.07), true);
        this.draw(0);
      },
      { signal },
    );
  }
}
