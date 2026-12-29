import { Fragment } from 'react';
import type { FC } from 'react';
import { crista } from './motor';

/** Texto em palavras, para entrar uma a uma. Quebra de linha com |. */
export const Palavras: FC<{ texto?: string; classe: string; dentro: string; quebra?: string }> = (props) => {
  const { texto = '', classe, dentro, quebra } = props;
  let i = 0;
  return (
    <>
      {texto.split('|').map((linha, l) => (
        <span key={`l${l}`} className={quebra}>
          {linha
            .trim()
            .split(/\s+/)
            .map((p) => {
              i += 1;
              return (
                <Fragment key={i}>
                  <span className={classe} data-p="">
                    <span className={dentro} style={{ ['--i' as string]: i - 1 }}>
                      {p}
                    </span>
                  </span>{' '}
                </Fragment>
              );
            })}
        </span>
      ))}
    </>
  );
};

/** Onda parada, usada como borda de topo antes do primeiro quadro. */
export const ondaTopo = (t: number, amp: number, nivel: number, fase = 0): string => {
  let d = 'M0 -10';
  for (let i = 0; i <= 24; i += 1) d += ` L${((i / 24) * 1000).toFixed(1)} ${(nivel + crista(i / 24, t, amp, fase)).toFixed(1)}`;
  return `${d} L1000 -10 Z`;
};
