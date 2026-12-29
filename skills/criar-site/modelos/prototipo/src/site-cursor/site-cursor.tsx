import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import clsx from 'clsx';
import s from './site-cursor.module.css';
import type { SiteCursorProps } from './site-cursor.props';

/** Desenho da ponta, em 24 x 24, com o ponto de clique em 0,0. Trocar por uma forma da marca do cliente. */
const FORMA = 'M1 1 L20 9 L11.5 11.5 L9 20 Z';

/** Cursor do site: uma forma da marca, com um halo que segue atrasado. So em computador com mouse. */
const SiteCursor: FC<SiteCursorProps> = (props) => {
  const { id, className, direction } = props;
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const base = raiz.current;
    const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // no editor a pagina roda dentro de um quadro: la o cursor normal fica
    if (!base || !fino || window.self !== window.top) return undefined;
    const no = base.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
    if (!no) return undefined;
    document.body.appendChild(no);
    const ponta = no.children[1] as HTMLElement;
    const halo = no.children[0] as HTMLElement;
    const estilo = document.createElement('style');
    estilo.textContent = 'html[data-site-cursor],html[data-site-cursor] *{cursor:none!important}html[data-site-cursor] :is(input,textarea,select,iframe){cursor:auto!important}';
    document.head.appendChild(estilo);
    let x = 0; let y = 0; let gx = 0; let gy = 0; let hx = 0; let hy = 0; let ang = 0; let raf = 0; let antes = 0; let comecou = false;
    const passo = (agora: number): void => {
      const dt = Math.min(0.05, (agora - (antes || agora)) / 1000);
      antes = agora;
      const kg = 1 - Math.exp(-dt * 38);
      const kh = 1 - Math.exp(-dt * 9);
      const vx = x - gx; const vy = y - gy;
      gx += vx * kg; gy += vy * kg; hx += (x - hx) * kh; hy += (y - hy) * kh;
      const vel = Math.hypot(vx, vy);
      const alvo = vel > 3 ? Math.max(-70, Math.min(70, vx * 1.6)) : 0;
      ang += (alvo - ang) * (1 - Math.exp(-dt * 10));
      ponta.style.transform = `translate3d(${gx}px, ${gy}px, 0) rotate(${ang}deg) scale(${1 - Math.min(0.2, vel / 400)}, ${1 + Math.min(0.4, vel / 160)})`;
      halo.style.transform = `translate3d(${hx}px, ${hy}px, 0)`;
      const parado = vel < 0.1 && Math.hypot(x - hx, y - hy) < 0.1 && Math.abs(ang) < 0.1;
      raf = parado ? 0 : requestAnimationFrame(passo);
    };
    const mover = (e: PointerEvent): void => {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      if (!comecou) {
        comecou = true; gx = x; gy = y; hx = x; hy = y;
        document.documentElement.setAttribute('data-site-cursor', '');
      }
      no.setAttribute('data-on', '');
      const alvo = e.target instanceof Element ? e.target.closest('a,button,[role="button"],summary,label') : null;
      no.toggleAttribute('data-link', !!alvo);
      if (!raf) { antes = 0; raf = requestAnimationFrame(passo); }
    };
    const some = (): void => no.removeAttribute('data-on');
    const aperta = (): void => no.setAttribute('data-aperta', '');
    const solta = (): void => no.removeAttribute('data-aperta');
    window.addEventListener('pointermove', mover, { passive: true });
    window.addEventListener('pointerdown', aperta);
    window.addEventListener('pointerup', solta);
    document.documentElement.addEventListener('mouseleave', some);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerdown', aperta);
      window.removeEventListener('pointerup', solta);
      document.documentElement.removeEventListener('mouseleave', some);
      document.documentElement.removeAttribute('data-site-cursor');
      no.remove();
      estilo.remove();
    };
  }, []);
  return (
    <div ref={raiz} id={id} dir={direction} className={clsx('site-cursor', s.raiz, className)} aria-hidden="true">
      <div className={s.cursor}>
        <span className={s.halo} />
        <svg className={s.ponta} viewBox="0 0 24 24"><path d={FORMA} fill="var(--cursor-cor)" stroke="var(--cursor-traco)" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};

export default SiteCursor;
