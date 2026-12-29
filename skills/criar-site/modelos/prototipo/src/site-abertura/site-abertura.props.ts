import type { A11y, Direction, Link } from '@wix/editor-react-types';

export type SiteAberturaProps = { id: string; className?: string; direction?: Direction; a11y?: A11y; titulo?: string; apoio?: string; botao?: string; botaoLink?: Link; segundo?: string };

export const defaultProps = {
  titulo: 'Título da abertura|em duas linhas',
  apoio: 'Uma frase com o fato mais forte do cliente.',
  botao: 'Falar com a equipe',
  botaoLink: { href: '#contato' },
  segundo: 'A cena seguinte|nasce desta',
} satisfies Omit<SiteAberturaProps, 'id' | 'className'>;
