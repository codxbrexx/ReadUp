'use client';

import { useRef, useEffect, useState } from 'react';

type Particle = {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  speed: number;
  drift: number;
  phase: number;
};

export function ReadingParticlePanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      canvas.width = width;
      canvas.height = height;
      setDimensions({ width, height });
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!dimensions.width || !dimensions.height) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const context = ctx;

    const { width, height } = dimensions;

    // Generate text-line particles that form the body of an open book
    const particles: Particle[] = [];
    const lineHeights = [6, 5, 4];
    const gap = 18;

    for (let y = height * 0.12; y < height * 0.88; y += gap) {
      const lineH = lineHeights[Math.floor(Math.random() * lineHeights.length)];
      const baseOpacity = 0.06 + Math.random() * 0.12;

      // Left page
      const leftMargin = width * 0.08;
      const leftWidth = width * 0.33 * (0.6 + Math.random() * 0.4);
      particles.push({
        x: leftMargin,
        y,
        width: leftWidth,
        height: lineH,
        opacity: baseOpacity,
        speed: 0.2 + Math.random() * 0.3,
        drift: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
      });

      // Right page
      const rightMargin = width * 0.56;
      const rightWidth = width * 0.33 * (0.6 + Math.random() * 0.4);
      particles.push({
        x: rightMargin,
        y,
        width: rightWidth,
        height: lineH,
        opacity: baseOpacity,
        speed: 0.2 + Math.random() * 0.3,
        drift: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Floating highlight particles (golden)
    type FloatDot = { x: number; y: number; r: number; opacity: number; vx: number; vy: number };
    const floatDots: FloatDot[] = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 2,
      opacity: 0.15 + Math.random() * 0.25,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.1 - Math.random() * 0.25,
    }));

    let raf: number;
    let t = 0;

    function draw() {
      context.clearRect(0, 0, width, height);

      // Draw the spine (center line)
      const cx = width * 0.5;
      const gradient = context.createLinearGradient(cx, height * 0.05, cx, height * 0.95);
      gradient.addColorStop(0, 'rgba(238,194,36,0)');
      gradient.addColorStop(0.3, 'rgba(238,194,36,0.18)');
      gradient.addColorStop(0.7, 'rgba(238,194,36,0.18)');
      gradient.addColorStop(1, 'rgba(238,194,36,0)');
      context.fillStyle = gradient;
      context.fillRect(cx - 1, height * 0.05, 2, height * 0.9);

      // Animate text-line particles
      particles.forEach((p) => {
        const pulse = Math.sin(t * p.speed + p.phase) * 0.5 + 0.5;
        const alpha = p.opacity * (0.5 + pulse * 0.5);
        const goldMix = pulse * 0.3;
        const r = Math.round(255 * goldMix + 224 * (1 - goldMix));
        const g = Math.round(194 * goldMix + 229 * (1 - goldMix));
        const b = Math.round(36 * goldMix + 245 * (1 - goldMix));

        context.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        context.fillRect(p.x + Math.sin(t * 0.3 + p.phase) * p.drift, p.y, p.width, p.height);
      });

      // Animate floating gold dots
      floatDots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -5) { d.y = height + 5; d.x = Math.random() * width; }
        if (d.x < 0 || d.x > width) d.vx *= -1;

        context.beginPath();
        context.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        context.fillStyle = `rgba(238,194,36,${d.opacity})`;
        context.fill();
      });

      t += 0.012;
      raf = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(raf);
  }, [dimensions]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
