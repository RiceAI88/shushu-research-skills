import React, { useEffect, useRef } from "react";
import { useSiteReducedMotion } from "./SiteMotion";

/**
 * 全站底层轻量科技微粒流场背景：
 * - 保持素净画布底色不变，仅绘制微米级呼吸星尘（冷石板灰 + 翡翠绿点缀）与克制的近距细丝
 * - 支持桌面端鼠标轻柔引力微澜、明暗主题实时切换、切走标签页自动休眠及减弱动态效果无障碍降级
 */
export function AmbientParticles({ theme = "light" }) {
  const canvasRef = useRef(null);
  const reducedMotion = useSiteReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let particles = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const createParticles = (w, h) => {
      const targetCount = w < 760 ? 28 : Math.min(64, Math.max(44, Math.round((w * h) / 26000)));
      const next = [];
      for (let i = 0; i < targetCount; i += 1) {
        const isEmerald = i % 4 === 0;
        const isFocal = i % 9 === 0;
        const angle = ((i * 137.5) % 360) * (Math.PI / 180);
        const speed = 0.12 + ((i * 29) % 100) * 0.002;
        next.push({
          x: ((i * 97 + 43) % 1000) * 0.001 * w,
          y: ((i * 173 + 89) % 1000) * 0.001 * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: isFocal ? 2.1 : 1.15 + ((i * 17) % 10) * 0.06,
          baseAlpha: isFocal ? 0.34 : isEmerald ? 0.28 : 0.2,
          phase: (i * 0.73) % (Math.PI * 2),
          pulseSpeed: 0.012 + (i % 5) * 0.003,
          isEmerald,
          isFocal,
        });
      }
      return next;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length) {
        particles = createParticles(width, height);
      } else {
        for (const p of particles) {
          if (p.x > width) p.x = width * Math.random();
          if (p.y > height) p.y = height * Math.random();
        }
      }
    };

    const drawFrame = (advance) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = theme === "dark";
      const neutralRgb = isDark ? "190, 190, 202" : "82, 82, 91";
      const emeraldRgb = isDark ? "52, 211, 153" : "13, 159, 110";
      const linkDist = width < 760 ? 92 : 118;
      const linkDistSq = linkDist * linkDist;
      const cursorDist = 156;
      const cursorDistSq = cursorDist * cursorDist;

      if (advance) {
        for (const p of particles) {
          p.phase += p.pulseSpeed;
          p.x += p.vx;
          p.y += p.vy;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dSq = dx * dx + dy * dy;
            if (dSq > 100 && dSq < cursorDistSq) {
              const force = (1 - dSq / cursorDistSq) * 0.012;
              p.x += dx * force;
              p.y += dy * force;
            }
          }

          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          else if (p.y > height + 12) p.y = -12;
        }
      }

      // 1. 克制的近距微细连线（每个节点最多连接 3 条，杜绝廉价蜘蛛网）
      ctx.lineWidth = 0.65;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        let links = 0;
        for (let j = i + 1; j < particles.length && links < 3; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < linkDistSq) {
            links += 1;
            const ratio = 1 - Math.sqrt(dSq) / linkDist;
            const lineAlpha = ratio * (isDark ? 0.095 : 0.075);
            const useEmerald = a.isEmerald || b.isEmerald;
            ctx.strokeStyle = `rgba(${useEmerald ? emeraldRgb : neutralRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // 鼠标周边的轻柔翡翠脉冲细丝
        if (pointer.active) {
          const cdx = pointer.x - a.x;
          const cdy = pointer.y - a.y;
          const cdSq = cdx * cdx + cdy * cdy;
          if (cdSq < cursorDistSq) {
            const cRatio = 1 - Math.sqrt(cdSq) / cursorDist;
            const cAlpha = cRatio * (isDark ? 0.18 : 0.14);
            ctx.strokeStyle = `rgba(${emeraldRgb}, ${cAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // 2. 绘制带呼吸明暗与微光晕的粒子节点
      for (const p of particles) {
        const twinkle = 0.72 + 0.28 * Math.sin(p.phase);
        const alpha = p.baseAlpha * twinkle * (isDark ? 1.15 : 1);
        const rgb = p.isEmerald ? emeraldRgb : neutralRgb;

        if (p.isFocal) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
          grad.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.36).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();

    if (reducedMotion) {
      drawFrame(false);
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    const tick = () => {
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="ambient-particles-canvas"
      data-testid="ambient-particles"
      aria-hidden="true"
    />
  );
}
