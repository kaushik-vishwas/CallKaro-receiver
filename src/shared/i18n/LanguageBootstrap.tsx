import React, {useEffect} from 'react';
import {useAppDispatch} from '@state/types';
import {setLanguage, setLanguageSelected} from '@state/slices/app.slice';
import {LanguageId, LANGUAGES, STORAGE_KEYS} from '@shared/constants';
import {storageService} from '@services/storage';

function isLanguageId(value: string | null): value is LanguageId {
  return Boolean(value && LANGUAGES.some(lang => lang.id === value));
}

/** Restores saved UI language into Redux on cold start. */
export function LanguageBootstrap({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [saved, selected] = await Promise.all([
        storageService.getItem(STORAGE_KEYS.LANGUAGE),
        storageService.getItem(STORAGE_KEYS.LANGUAGE_SELECTED),
      ]);
      if (cancelled) {
        return;
      }
      if (isLanguageId(saved)) {
        dispatch(setLanguage(saved));
      }
      if (selected === '1') {
        dispatch(setLanguageSelected(true));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  return <>{children}</>;
}
