/**
 * FadeInScale Animation Component
 * Combined fade and scale animation using Reanimated
 */

import React, { useEffect } from 'react';
import { ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from 'react-native-reanimated';

export interface FadeInScaleProps {
  children: React.ReactNode;
  delay?: number;
  initialScale?: number;
  style?: ViewStyle;
}

export const FadeInScale: React.FC<FadeInScaleProps> = ({
  children,
  delay = 0,
  initialScale = 0.9,
  style,
}) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(initialScale);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withSpring(1, {
        damping: 15,
        stiffness: 150,
        mass: 1,
      })
    );
    scale.value = withDelay(
      delay,
      withSpring(1, {
        damping: 15,
        stiffness: 150,
        mass: 1,
      })
    );
  }, [opacity, scale, delay, initialScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

export default FadeInScale;
