// So para o prototipo local: no Wix estes tipos vem do pacote de verdade.
declare module '@wix/editor-react-types' {
  export type Image = { url?: string; alt?: string; width?: number; height?: number };
  export type Link = { href?: string; target?: string; rel?: string };
  export type Direction = 'ltr' | 'rtl';
  export type A11y = { ariaLabel?: string };
}
declare module '*.module.css' {
  const s: Record<string, string>;
  export default s;
}
