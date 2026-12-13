import { createContext } from 'react';
import { content, type Content, type Lang } from '../content';

export interface LanguageValue {
  lang: Lang;
  t: Content;
  setLang: (l: Lang) => void;
}

export const LanguageContext = createContext<LanguageValue>({
  lang: 'es',
  t: content.es,
  setLang: () => {},
});
