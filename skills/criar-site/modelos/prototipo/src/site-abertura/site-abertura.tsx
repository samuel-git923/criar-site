import { useRef } from 'react';
import type { FC } from 'react';
import clsx from 'clsx';
import s from './site-abertura.module.css';
import type { SiteAberturaProps } from './site-abertura.props';
import { onda, suave, trecho, useCena } from '../lib/motor';
import { Palavras } from '../lib/partes';

/** Exemplo de cena presa a rolagem: chegada em CSS, mergulho e passagem para a proxima. Trocar pela ideia do cliente. */
const SiteAbertura: FC<SiteAberturaProps> = ({ id, className, direction, a11y, titulo, apoio, botao, botaoLink, segundo }) => {
  const trilha = useRef<HTMLElement>(null);
  useCena(trilha, ({ p, mx, my, t }) => {
    const q = (n: string): HTMLElement | null => trilha.current?.querySelector<HTMLElement>(`[data-c="${n}"]`) ?? null;
    const forma = q('forma');
    if (forma) forma.style.transform = `translate3d(${mx * 26}px, ${my * 18}px, 0) scale(${1 + suave(trecho(p, 0.08, 0.5)) * 9})`;
    const hero = q('hero');
    if (hero) {
      hero.style.opacity = String(1 - trecho(p, 0.1, 0.22));
      hero.style.visibility = p > 0.23 ? 'hidden' : 'visible';
    }
    q('segundo')?.toggleAttribute('data-on', p > 0.5 && p < 0.88);
    const sobe = suave(trecho(p, 0.86, 1));
    trilha.current?.querySelector('[data-c="onda"]')?.setAttribute('d', onda(sobe * 1.2 - 0.08, t, 40));
  });
  return (
    <section ref={trilha} id={id} dir={direction} aria-label={a11y?.ariaLabel} className={clsx('site-abertura', s.raiz, className)}>
      <div className={s.tela}>
        <div data-c="forma" className={s.forma}><div className={s.disco} /></div>
        <div data-c="hero" className={s.hero}>
          <h1 className={clsx('site-abertura-titulo', s.titulo)}><Palavras texto={titulo} classe={s.palavra} dentro={s.dentro} quebra={s.linha} /></h1>
          <p className={clsx('site-abertura-apoio', s.apoio)}>{apoio}</p>
          <a href={botaoLink?.href} target={botaoLink?.target} className={clsx('site-abertura-botao', s.botao)}>{botao}</a>
        </div>
        <h2 data-c="segundo" className={clsx('site-abertura-segundo', s.segundo)}><Palavras texto={segundo} classe={s.palavra} dentro={s.dentro} quebra={s.linha} /></h2>
        <svg className={s.onda} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path data-c="onda" fill="#14151c" /></svg>
      </div>
    </section>
  );
};

export default SiteAbertura;
