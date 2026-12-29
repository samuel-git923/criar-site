import type { A11y, Direction } from '@wix/editor-react-types';

export type SiteCursorProps = { id: string; className?: string; direction?: Direction; a11y?: A11y };

export const defaultProps = {} satisfies Omit<SiteCursorProps, 'id' | 'className'>;
