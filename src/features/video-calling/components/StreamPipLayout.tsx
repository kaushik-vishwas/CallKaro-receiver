import React, {useEffect, useMemo, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

type Props = {
  top?: number;
  right?: number;
  children?: React.ReactNode;
};

/**
 * WhatsApp-style video layout:
 * - While alone (e.g. right after accept): local camera full screen
 * - With remote: full screen = remote, small box = self
 * - Tap small box: swap (full = self, small = other)
 * Children (HUD) render between fullscreen and PiP so the small box stays tappable.
 */
export function StreamPipLayout({
  top = 72,
  right = 16,
  children,
}: Props): React.JSX.Element {
  const [mods, setMods] = useState<{
    useCallStateHooks: () => {
      useLocalParticipant: () => any;
      useRemoteParticipants: () => any[];
    };
    ParticipantView: React.ComponentType<any>;
  } | null>(null);
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = require('@stream-io/video-react-native-sdk');
      setMods({
        useCallStateHooks: mod.useCallStateHooks,
        ParticipantView: mod.ParticipantView,
      });
    } catch {
      setMods(null);
    }
  }, []);

  if (!mods) {
    return <View style={styles.fill}>{children}</View>;
  }

  return (
    <StreamPipLayoutInner
      useCallStateHooks={mods.useCallStateHooks}
      ParticipantView={mods.ParticipantView}
      swapped={swapped}
      onSwap={() => setSwapped(prev => !prev)}
      top={top}
      right={right}>
      {children}
    </StreamPipLayoutInner>
  );
}

function StreamPipLayoutInner({
  useCallStateHooks,
  ParticipantView,
  swapped,
  onSwap,
  top,
  right,
  children,
}: {
  useCallStateHooks: () => {
    useLocalParticipant: () => any;
    useRemoteParticipants: () => any[];
  };
  ParticipantView: React.ComponentType<any>;
  swapped: boolean;
  onSwap: () => void;
  top: number;
  right: number;
  children?: React.ReactNode;
}): React.JSX.Element {
  const {useLocalParticipant, useRemoteParticipants} = useCallStateHooks();
  const localParticipant = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const remoteParticipant = remoteParticipants?.[0] ?? null;

  const {fullParticipant, pipParticipant, canSwap} = useMemo(() => {
    if (!remoteParticipant) {
      return {
        fullParticipant: localParticipant || null,
        pipParticipant: null,
        canSwap: false,
      };
    }
    if (swapped) {
      return {
        fullParticipant: localParticipant || remoteParticipant,
        pipParticipant: remoteParticipant,
        canSwap: Boolean(localParticipant),
      };
    }
    return {
      fullParticipant: remoteParticipant,
      pipParticipant: localParticipant || null,
      canSwap: Boolean(localParticipant),
    };
  }, [localParticipant, remoteParticipant, swapped]);

  return (
    <View style={styles.fill}>
      {fullParticipant ? (
        <ParticipantView
          participant={fullParticipant}
          style={styles.fullVideo}
          objectFit="cover"
          videoZOrder={0}
          ParticipantLabel={null}
          ParticipantNetworkQualityIndicator={null}
          ParticipantReaction={null}
        />
      ) : (
        <View style={styles.transparentFill} pointerEvents="none" />
      )}

      <View style={styles.hud} pointerEvents="box-none">
        {children}
      </View>

      {pipParticipant ? (
        <Pressable
          style={[styles.pip, {top, right}]}
          onPress={canSwap ? onSwap : undefined}
          disabled={!canSwap}
          accessibilityRole="button"
          accessibilityLabel="Swap camera views">
          <ParticipantView
            participant={pipParticipant}
            style={styles.pipVideo}
            objectFit="cover"
            videoZOrder={1}
            ParticipantLabel={null}
            ParticipantNetworkQualityIndicator={null}
            ParticipantReaction={null}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullVideo: {
    ...StyleSheet.absoluteFillObject,
  },
  transparentFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  hud: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  pip: {
    position: 'absolute',
    width: 92,
    height: 128,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: '#111827',
    zIndex: 30,
    elevation: 10,
  },
  pipVideo: {
    flex: 1,
  },
});
