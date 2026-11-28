import React, {useEffect, useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';

export type MessagePopupOptions = {
  title: string;
  message: string;
  /** Label for the main button. Default "OK". */
  primaryLabel?: string;
  onPrimary?: () => void;
  /** Optional second button, e.g. "Cancel". */
  secondaryLabel?: string;
  onSecondary?: () => void;
};

type MessagePopupProps = MessagePopupOptions & {
  visible: boolean;
  onClose: () => void;
};

/** In-app popup card (replaces the phone's plain alert). */
export function MessagePopup({
  visible,
  title,
  message,
  primaryLabel = 'OK',
  onPrimary,
  secondaryLabel,
  onSecondary,
  onClose,
}: MessagePopupProps): React.JSX.Element {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>!</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttons}>
            {secondaryLabel ? (
              <Pressable
                style={[styles.button, styles.secondaryButton]}
                onPress={() => {
                  onClose();
                  onSecondary?.();
                }}>
                <Text style={styles.secondaryText}>{secondaryLabel}</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[styles.button, styles.primaryButton]}
              onPress={() => {
                onClose();
                onPrimary?.();
              }}>
              <Text style={styles.primaryText}>{primaryLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/**
 * Keeps one popup per screen. Call show(...) to open it and render `popup`
 * once inside the screen's returned JSX.
 */
export function useMessagePopup() {
  const [state, setState] = useState<MessagePopupOptions | null>(null);
  const popup = (
    <MessagePopup
      visible={state !== null}
      title={state?.title ?? ''}
      message={state?.message ?? ''}
      primaryLabel={state?.primaryLabel}
      onPrimary={state?.onPrimary}
      secondaryLabel={state?.secondaryLabel}
      onSecondary={state?.onSecondary}
      onClose={() => setState(null)}
    />
  );
  return {show: (options: MessagePopupOptions) => setState(options), popup};
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(17,24,39,0.45)',
    paddingHorizontal: 28,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 18,
    alignItems: 'center',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
    fontWeight: '800',
    color: '#9F2FF7',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
  },
  message: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#4B5563',
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    width: '100%',
  },
  button: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#9F2FF7',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#F3F4F6',
  },
  secondaryText: {
    color: '#374151',
    fontSize: 15,
    fontWeight: '700',
  },
});

// ---------------------------------------------------------------------------
// App-wide alert: a drop-in for react-native's Alert.alert that shows the popup.
// PopupHost is mounted once at the app root.
// ---------------------------------------------------------------------------

type AlertButton = {text?: string; style?: string; onPress?: () => void};
type Listener = (next: MessagePopupOptions | null) => void;

let currentPopup: MessagePopupOptions | null = null;
const listeners = new Set<Listener>();

function publish(next: MessagePopupOptions | null) {
  currentPopup = next;
  listeners.forEach(listener => listener(next));
}

export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const list = buttons ?? [];
    const primary = list.length ? list[list.length - 1] : undefined;
    const secondary = list.length > 1 ? list[0] : undefined;
    publish({
      title,
      message: message ?? '',
      primaryLabel: primary?.text ?? 'OK',
      onPrimary: primary?.onPress,
      secondaryLabel: secondary?.text,
      onSecondary: secondary?.onPress,
    });
  },
};

export function PopupHost(): React.JSX.Element {
  const [state, setState] = useState<MessagePopupOptions | null>(currentPopup);
  useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return (
    <MessagePopup
      visible={state !== null}
      title={state?.title ?? ''}
      message={state?.message ?? ''}
      primaryLabel={state?.primaryLabel}
      onPrimary={state?.onPrimary}
      secondaryLabel={state?.secondaryLabel}
      onSecondary={state?.onSecondary}
      onClose={() => publish(null)}
    />
  );
}
