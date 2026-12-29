import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import clsx from 'clsx';
import s from './site-cartoes.module.css';
import type { SiteCartoesProps } from './site-cartoes.props';
import { foto, useCena, useEntradas } from '../lib/motor';
import { Palavras } from '../lib/partes';

/** Borda que muda de cor, brilho atras seguindo o mouse e inclinacao. No toque, acende o cartao do centro da tela. */
const SiteCartoes: FC<SiteCartoesProps> = ({ id, className, direction, a11y, titulo, cartoes = [] }) => {
  const raiz = useRef<HTMLElement>(null);
  const grade = useRef<HTMLUListElement>(null);
  const mouse = useRef({ x: -9999, y: -9999, toque: true });
  useEntradas(raiz);
  useEffect(() => {
    const mover = (e: PointerEvent): void => { mouse.current = { x: e.clientX, y: e.clientY, toque: e.pointerType === 'touch' }; };
    mouse.current.toque = window.matchMedia('(hover: none)').matches;
    window.addEventListener('pointermove', mover, { passive: true });
    return () => window.removeEventListener('pointermove', mover);
  }, []);
  useCena(raiz, ({ t, h, calmo }) => {
    const g = grade.current;
    if (!g) return;
    const m = mouse.current;
    const rg = g.getBoundingClientRect();
    g.style.setProperty('--ang', `${(t * 70) % 360}deg`);
    g.style.setProperty('--lx', `${m.x - rg.left}px`);
    g.style.setProperty('--ly', `${m.y - rg.top}px`);
    let perto: HTMLElement | null = null;
    let menor = Infinity;
    const lista = [...g.querySelectorAll<HTMLElement>('[data-cartao]')];
    lista.forEach((c) => {
      const r = (c.parentElement ?? c).getBoundingClientRect();
      const x = m.x - r.left;
      const y = m.y - r.top;
      const dentro = !m.toque && x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      c.style.setProperty('--x', m.toque ? '50%' : `${x}px`);
      c.style.setProperty('--y', m.toque ? '80%' : `${y}px`);
      c.style.setProperty('--rx', `${dentro && !calmo ? (0.5 - y / r.height) * 7 : 0}deg`);
      c.style.setProperty('--ry', `${dentro && !calmo ? (x / r.width - 0.5) * 9 : 0}deg`);
      if (!m.toque) c.toggleAttribute('data-aceso', dentro);
      const meio = Math.abs(r.top + r.height / 2 - h / 2);
      if (meio < menor) { menor = meio; perto = c; }
    });
    if (m.toque) lista.forEach((c) => c.toggleAttribute('data-aceso', c === perto && menor < h * 0.3));
  });
  return (
    <section ref={raiz} id={id} dir={direction} aria-label={a11y?.ariaLabel} className={clsx('site-cartoes', s.raiz, className)}>
      <h2 data-r="" className={clsx('site-cartoes-titulo', s.titulo)}><Palavras texto={titulo} classe={s.palavra} dentro={s.dentro} quebra={s.linha} /></h2>
      <ul ref={grade} className={s.grade}>
        {cartoes.map((c, i) => (
          <li key={c.nome ?? i} data-r="" className={s.celula} style={{ ['--i' as string]: i }}>
            <article data-cartao="" tabIndex={0} className={clsx('site-cartoes-cartao', s.cartao)}>
              <div className={s.miolo}>
                {c.image?.url ? <img className={s.foto} src={foto(c.image, 1200)} alt={c.image.alt ?? ''} loading="lazy" /> : null}
                <h3 className={clsx('site-cartoes-nome', s.nome)}>{c.nome}</h3>
                <p className={clsx('site-cartoes-texto', s.texto)}>{c.texto}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SiteCartoes;
