import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild } from '@angular/core';
import { hasFinePointer, prefersReducedMotion } from './motion';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

const LINK_DISTANCE = 130;
const CURSOR_DISTANCE = 180;

/**
 * Animated "neural network" of drifting nodes behind the hero. Nodes link up
 * when close and reach towards the cursor. The loop pauses when the hero is
 * off-screen or the tab is hidden; reduced-motion users get one static frame.
 */
@Component({
  selector: 'app-neural-background',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pointer-events-none absolute inset-0 -z-10 block', 'aria-hidden': 'true' },
  template: `<canvas #canvas class="h-full w-full"></canvas>`,
})
export class NeuralBackground {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  private nodes: Node[] = [];
  private cursor: { x: number; y: number } | null = null;
  private frame = 0;
  private running = false;
  private visible = true;

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.init()));
  }

  private init(): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return; // e.g. jsdom
    const reduce = prefersReducedMotion();
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = this.host.clientWidth;
      height = this.host.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(80, Math.max(24, (width * height) / 16000)));
      this.nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
      if (reduce || !this.running) this.draw(ctx, width, height);
    };

    const loop = () => {
      this.step(width, height);
      this.draw(ctx, width, height);
      this.frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduce || this.running || !this.visible || document.hidden) return;
      this.running = true;
      this.frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      this.running = false;
      cancelAnimationFrame(this.frame);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(this.host);
    const io = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.visible ? start() : stop();
    });
    io.observe(this.host);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    const section = this.host.parentElement;
    const onMove = (e: PointerEvent) => {
      const rect = this.host.getBoundingClientRect();
      this.cursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => (this.cursor = null);
    if (section && hasFinePointer()) {
      section.addEventListener('pointermove', onMove, { passive: true });
      section.addEventListener('pointerleave', onLeave, { passive: true });
    }

    resize();
    start();

    this.destroyRef.onDestroy(() => {
      stop();
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      section?.removeEventListener('pointermove', onMove);
      section?.removeEventListener('pointerleave', onLeave);
    });
  }

  private step(width: number, height: number): void {
    for (const n of this.nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
      if (this.cursor) {
        const dx = this.cursor.x - n.x;
        const dy = this.cursor.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < CURSOR_DISTANCE && d > 1) {
          n.x += (dx / d) * 0.25;
          n.y += (dy / d) * 0.25;
        }
      }
    }
  }

  private draw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.clearRect(0, 0, width, height);
    const nodes = this.nodes;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < LINK_DISTANCE) {
          ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - d / LINK_DISTANCE) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    if (this.cursor) {
      for (const n of nodes) {
        const d = Math.hypot(this.cursor.x - n.x, this.cursor.y - n.y);
        if (d < CURSOR_DISTANCE) {
          ctx.strokeStyle = `rgba(103, 232, 249, ${(1 - d / CURSOR_DISTANCE) * 0.45})`;
          ctx.beginPath();
          ctx.moveTo(this.cursor.x, this.cursor.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(103, 232, 249, 0.8)';
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
