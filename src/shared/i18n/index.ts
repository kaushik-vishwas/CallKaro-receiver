import {useCallback} from 'react';
import {useAppSelector} from '@state/types';
import {LanguageId} from '@shared/constants';
import {translate} from './translations';

export function useTranslation() {
  const language = useAppSelector(
    state => state.app.language,
  ) as LanguageId;

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
    [language],
  );

  return {t, language};
}

export {translate} from './translations';
