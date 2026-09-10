import React, {useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from '@shared/i18n';
import {receiverColors} from '@shared/theme';
import {CamIcon, MicIcon, NotIcon} from './ReceiverPermissionIcons';

type PermissionStepId = 'microphone' | 'camera' | 'notifications';

type ReceiverPermissionOverlayProps = {
  visible: boolean;
  onComplete: () => void;
};

export function ReceiverPermissionOverlay({
  visible,
  onComplete,
}: ReceiverPermissionOverlayProps): React.JSX.Element {
  const {t} = useTranslation();
  const [stepIndex, setStepIndex] = useState(0);

  const steps: Array<{
    id: PermissionStepId;
    title: string;
    buttonLabel: string;
    Icon: (props: {size?: number}) => React.JSX.Element;
  }> = [
    {
      id: 'microphone',
      title: t('permissions.microphone'),
      buttonLabel: t('permissions.allowMic'),
      Icon: MicIcon,
    },
    {
      id: 'camera',
      title: t('permissions.camera'),
      buttonLabel: t('permissions.allowCamera'),
      Icon: CamIcon,
    },
    {
      id: 'notifications',
      title: t('permissions.notifications'),
      buttonLabel: t('permissions.allowNotifications'),
      Icon: NotIcon,
    },
  ];

  const step = steps[stepIndex];
  const StepIcon = step.Icon;

  const onAllow = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(prev => prev + 1);
      return;
    }
    setStepIndex(0);
    onComplete();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onComplete}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.subtitle}>
            Allow Access to Saved services for{' '}
            <Text style={styles.highlight}>Better Experience</Text>
          </Text>

          <View style={styles.iconWrap}>
            <StepIcon size={120} />
          </View>

          <Pressable style={styles.button} onPress={onAllow}>
            <Text style={styles.buttonText}>{step.buttonLabel}</Text>
          </Pressable>

          <View style={styles.dots}>
            {steps.map((item, index) => (
              <View
                key={item.id}
                style={[styles.dot, index === stepIndex && styles.dotActive]}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: receiverColors.white,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: receiverColors.text,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: receiverColors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  highlight: {
    color: receiverColors.primary,
    fontWeight: '700',
  },
  iconWrap: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  button: {
    width: '100%',
    minHeight: 52,
    borderRadius: 26,
    backgroundColor: receiverColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: receiverColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 18,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  dotActive: {
    width: 18,
    backgroundColor: receiverColors.primary,
  },
});
