import React, {useEffect, useRef} from 'react';
import {CommonActions, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {STORAGE_KEYS} from '@shared/constants';
import {storageService} from '@services/storage';
import {SplashView} from '../components/SplashView';

type NavigationProp = NativeStackNavigationProp<
  Record<string, object | undefined>
>;

const SPLASH_MS = 1800;

export function SplashScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const navigatedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const languageSelected = await storageService.getItem(
        STORAGE_KEYS.LANGUAGE_SELECTED,
      );
      if (cancelled || navigatedRef.current) {
        return;
      }
      navigatedRef.current = true;
      const next =
        languageSelected === '1'
          ? ROUTE_NAMES.LOGIN
          : ROUTE_NAMES.SELECT_LANGUAGE;
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: next}],
        }),
      );
    }, SPLASH_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [navigation]);

  return <SplashView />;
}
