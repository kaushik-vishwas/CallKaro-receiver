import {Platform, Vibration} from 'react-native';

/**
 * Outbound ringback / inbound ringtone feedback.
 * Vibration always; expo-av loops local project tones.
 */
export type CallRingtoneKind = 'incoming' | 'outgoing';

type RingtoneHandle = {
  stop: () => void;
};

let active: RingtoneHandle | null = null;
let audioSound: {
  stopAsync?: () => Promise<void>;
  unloadAsync?: () => Promise<void>;
} | null = null;
/** Bumps on every start/stop so late Sound.createAsync cannot keep ringing. */
let ringtoneGeneration = 0;

const ANDROID_PATTERN = [0, 700, 500, 700, 500, 700, 900];

/** Local assets (filenames use project spelling `incomming`). */
const TONE_SOURCE: Record<CallRingtoneKind, number> = {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  incoming: require('../../../sounds/incomming.mp3'),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  outgoing: require('../../../sounds/outgoing.mp3'),
};

async function tryStartAudioTone(
  kind: CallRingtoneKind,
  generation: number,
): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Audio = require('expo-av').Audio;
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
    if (generation !== ringtoneGeneration) {
      return;
    }
    const {sound} = await Audio.Sound.createAsync(TONE_SOURCE[kind], {
      isLooping: true,
      volume: kind === 'incoming' ? 0.95 : 0.75,
      shouldPlay: true,
    });
    if (generation !== ringtoneGeneration) {
      sound.stopAsync?.().catch(() => undefined);
      sound.unloadAsync?.().catch(() => undefined);
      return;
    }
    audioSound = sound;
  } catch {
    if (generation === ringtoneGeneration) {
      audioSound = null;
    }
  }
}

function startVibration(generation: number): void {
  if (Platform.OS === 'android') {
    Vibration.vibrate(ANDROID_PATTERN, true);
    return;
  }
  Vibration.vibrate();
  const pulse = setInterval(() => {
    if (generation !== ringtoneGeneration) {
      clearInterval(pulse);
      return;
    }
    Vibration.vibrate();
  }, 2200);
  active = {
    stop: () => clearInterval(pulse),
  };
}

export async function startCallRingtone(
  kind: CallRingtoneKind = 'incoming',
): Promise<void> {
  stopCallRingtone();
  const generation = ++ringtoneGeneration;
  startVibration(generation);
  void tryStartAudioTone(kind, generation);
}

export async function startIncomingRingtone(): Promise<void> {
  return startCallRingtone('incoming');
}

export async function startOutgoingRingtone(): Promise<void> {
  return startCallRingtone('outgoing');
}

export function stopCallRingtone(): void {
  ringtoneGeneration += 1;
  try {
    Vibration.cancel();
  } catch {
    /* ignore */
  }
  active?.stop();
  active = null;
  const sound = audioSound;
  audioSound = null;
  if (sound) {
    sound.stopAsync?.().catch(() => undefined);
    sound.unloadAsync?.().catch(() => undefined);
  }
}
