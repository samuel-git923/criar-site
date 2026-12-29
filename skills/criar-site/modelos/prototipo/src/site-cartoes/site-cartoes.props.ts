import type { A11y, Direction, Image } from '@wix/editor-react-types';

export type Cartao = { nome?: string; texto?: string; image?: Image };
export type SiteCartoesProps = { id: string; className?: string; direction?: Direction; a11y?: A11y; titulo?: string; cartoes?: Array<Cartao> };

// Com foto: image: { url: '@@U:nome-do-arquivo@@', alt: 'o que aparece na foto' }
export const defaultProps = {
  titulo: 'Cartões com|borda acesa',
  cartoes: [
    { nome: 'Primeiro', texto: 'Um fato, não um adjetivo.' },
    { nome: 'Segundo', texto: 'Uma linha sobre o uso.' },
    { nome: 'Terceiro', texto: 'O que muda no dia da pessoa.' },
  ],
} satisfies Omit<SiteCartoesProps, 'id' | 'className'>;
