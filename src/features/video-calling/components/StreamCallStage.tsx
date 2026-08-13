import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {getVideoCallProvider} from '../providers/videoCallProvider';

type Props = {
  active: boolean;
  children?: React.ReactNode;
};

export function StreamCallStage({
  active,
  children,
}: Props): React.JSX.Element | null {
  const [mods, setMods] = useState<{
    StreamVideo: React.ComponentType<any>;
    StreamCall: React.ComponentType<any>;
    CallContent: React.ComponentType<any>;
  } | null>(null);
  const [handles, setHandles] = useState<{
    client: unknown;
    call: unknown;
  } | null>(null);

  useEffect(() => {
    if (!active) {
      setMods(null);
      setHandles(null);
      return;
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = require('@stream-io/video-react-native-sdk');
      setMods({
        StreamVideo: mod.StreamVideo,
        StreamCall: mod.StreamCall,
        CallContent: mod.CallContent,
      });
    } catch {
      setMods(null);
    }

    let tries = 0;
    const tick = () => {
      const session = getVideoCallProvider().getStreamSession?.() ?? null;
      if (session?.client && session?.call) {
        setHandles(session);
        return;
      }
      tries += 1;
      if (tries < 40) {
        timer = setTimeout(tick, 100);
      }
    };
    let timer: ReturnType<typeof setTimeout> | null = setTimeout(tick, 0);
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [active]);

  if (!active) {
    return null;
  }

  if (!mods || !handles) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>
          Connecting video…{'\n'}
          {!mods
            ? '(GetStream SDK missing — rebuild the APK)'
            : '(Waiting for GetStream session — check live STREAM_API_KEY/SECRET)'}
        </Text>
      </View>
    );
  }

  const {StreamVideo, StreamCall, CallContent} = mods;
  const EmptyControls = () => null;

  return (
    <View style={styles.root}>
      <StreamVideo client={handles.client}>
        <StreamCall call={handles.call}>
          <CallContent CallControls={EmptyControls} />
          {children}
        </StreamCall>
      </StreamVideo>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#000'},
  fallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: 24,
  },
  fallbackText: {
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
});
