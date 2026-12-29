import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { Image } from '@wix/editor-react-types';

export const limitar = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Progresso de 0 a 1 dentro do trecho [a, b]. */
export const trecho = (p: number, a: number, b: number): number => limitar((p - a) / (b - a));
export const suave = (t: number): number => t * t * (3 - 2 * t);
export const saida = (t: number): number => 1 - Math.pow(1 - t, 3);

export type Quadro = {
  /** progresso da rolagem na trilha, 0 a 1 */ p: number;
  /** velocidade suavizada da rolagem */ v: number;
  /** mouse de -1 a 1 */ mx: number;
  my: number;
  /** segundos desde o inicio */ t: number;
  w: number;
  h: number;
  /** topo da trilha em relacao a janela, em px */ topo: number;
  /** usuario pediu menos movimento */ calmo: boolean;
};

/** Laco de animacao que so roda com a trilha visivel. */
export const useCena = (ref: RefObject<HTMLElement>, desenhar: (q: Quadro) => void): void => {
  const fn = useRef(desenhar);
  fn.current = desenhar;
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let ativo = false;
    let ultimo = 0;
    let inicio = 0;
    let p = -1;
    let v = 0;
    let mx = 0;
    let my = 0;
    let ax = 0;
    let ay = 0;
    const passo = (agora: number): void => {
      if (!ativo) return;
      if (!inicio) inicio = agora;
      const dt = Math.min(0.1, (agora - (ultimo || agora)) / 1000);
      ultimo = agora;
      const calmo = mq.matches;
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      const alvo = limitar(-r.top / Math.max(1, r.height - h));
      const antes = p;
      p = p < 0 || calmo ? alvo : p + (alvo - p) * (1 - Math.exp(-dt * 10));
      if (Math.abs(alvo - p) < 0.00005) p = alvo;
      const vel = antes < 0 || !dt ? 0 : ((p - antes) * (r.height - h)) / dt / 1000;
      v += (vel - v) * (1 - Math.exp(-dt * 6));
      const k = 1 - Math.exp(-dt * 5);
      mx += ((calmo ? 0 : ax) - mx) * k;
      my += ((calmo ? 0 : ay) - my) * k;
      fn.current({ p, v, mx, my, t: calmo ? 0 : (agora - inicio) / 1000, w: r.width, h, topo: r.top, calmo });
      raf = requestAnimationFrame(passo);
    };
    const mover = (e: PointerEvent): void => {
      if (e.pointerType === 'touch') return;
      ax = (e.clientX / window.innerWidth) * 2 - 1;
      ay = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        const agora = e.isIntersecting;
        if (agora && !ativo) {
          ativo = true;
          ultimo = 0;
          raf = requestAnimationFrame(passo);
        } else if (!agora) {
          ativo = false;
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: '15% 0px' },
    );
    io.observe(el);
    window.addEventListener('pointermove', mover, { passive: true });
    return () => {
      ativo = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', mover);
    };
  }, [ref]);
};

/** Liga data-on nos elementos marcados com data-r quando entram na tela. */
export const useEntradas = (ref: RefObject<HTMLElement>): void => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.setAttribute('data-js', '');
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute('data-on', '');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    );
    el.querySelectorAll('[data-r]').forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, [ref]);
};

/** Endereco leve de uma imagem do Wix, na largura pedida. */
export const foto = (img: Image | undefined, w: number): string | undefined => {
  const u = img?.url;
  if (!u) return undefined;
  if (!u.includes('static.wixstatic.com/media/') || u.includes('/v1/')) return u;
  return `${u}/v1/fit/w_${w},h_${w},q_85,enc_auto/foto.webp`;
};

/** Borda de onda: y (px) da crista em x (0 a 1). */
export const crista = (x: number, t: number, amp: number, fase = 0): number =>
  amp * (Math.sin(x * 6.1 + t * 1.1 + fase) * 0.62 + Math.sin(x * 11.7 - t * 0.8 + fase * 2.3) * 0.38);

/** Caminho SVG de uma onda que enche a caixa de baixo para cima (viewBox 1000 x 1000). */
export const onda = (nivel: number, t: number, amp: number, fase = 0): string => {
  const base = 1000 * (1 - nivel);
  let d = `M0 1010 L0 ${(base + crista(0, t, amp, fase)).toFixed(1)}`;
  for (let i = 1; i <= 24; i += 1) d += ` L${((i / 24) * 1000).toFixed(1)} ${(base + crista(i / 24, t, amp, fase)).toFixed(1)}`;
  return `${d} L1000 1010 Z`;
};
