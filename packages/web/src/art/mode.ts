import { createContext } from 'preact';
import { useContext } from 'preact/hooks';

/**
 * Se as abas mostram arte. A bancada o desliga no modo discreto: nenhum desenho entra na página
 * (não é só escondido), e cada tela diz em texto o que o desenho dizia.
 */
export const ArtMode = createContext(true);

export const useArt = (): boolean => useContext(ArtMode);

/**
 * As classes que ligam os acabamentos de `feedback.css`: nenhuma no modo discreto; com a chave de
 * movimento desligada, só o que fica parado.
 */
export const frameClass = (preferences: { discreetMode: boolean; panoramaMotion: boolean }) =>
  preferences.discreetMode ? '' : preferences.panoramaMotion ? ' adorned lively' : ' adorned';
