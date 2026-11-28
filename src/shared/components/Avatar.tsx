import React from 'react';
import {Image, StyleProp, StyleSheet, View, ViewStyle} from 'react-native';

type AvatarProps = {
  /** Photo URL. When empty, a grey silhouette is shown instead. */
  uri?: string | null;
  size: number;
  style?: StyleProp<ViewStyle>;
};

const SILHOUETTE = '#9CA3AF';
const BACKGROUND = '#E5E7EB';

/** Circular profile picture with a placeholder silhouette when no photo exists. */
export function Avatar({uri, size, style}: AvatarProps): React.JSX.Element {
  const headSize = size * 0.36;
  const bodyWidth = size * 0.72;
  const bodyHeight = size * 0.4;

  return (
    <View
      style={[
        styles.frame,
        {width: size, height: size, borderRadius: size / 2, backgroundColor: BACKGROUND},
        style,
      ]}>
      {uri ? (
        <Image source={{uri}} style={styles.photo} />
      ) : (
        <>
          <View
            style={[
              styles.shape,
              {
                width: headSize,
                height: headSize,
                borderRadius: headSize / 2,
                top: size * 0.16,
                left: (size - headSize) / 2,
              },
            ]}
          />
          <View
            style={[
              styles.shape,
              {
                width: bodyWidth,
                height: bodyHeight,
                borderTopLeftRadius: bodyWidth / 2,
                borderTopRightRadius: bodyWidth / 2,
                top: size * 0.56,
                left: (size - bodyWidth) / 2,
              },
            ]}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  shape: {
    position: 'absolute',
    backgroundColor: SILHOUETTE,
  },
});
