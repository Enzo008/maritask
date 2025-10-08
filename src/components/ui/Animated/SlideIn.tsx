/**
 * SlideIn Animation Component
 * Slide in animation using Reanimated
 */

import React, { useEffect } from 'react';
import { ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from 'react-native-reanimated';

export type SlideDirection = 'left' | 'right' | 'top' | 'bottom';

export interface SlideInProps {
  children: React.ReactNode;
  direction?: SlideDirection;
  delay?: number;
  distance?: number;
  style?: ViewStyle;
}

export const SlideIn: React.FC<SlideInProps> = ({
  children,
  direction = 'bottom',
  delay = 0,
  distance = 50,
  style,
}) => {
  const translateX = useSharedValue(
    direction === 'left' ? -distance : direction === 'right' ? distance : 0
  );
  const translateY = useSharedValue(
    direction === 'top' ? -distance : direction === 'bottom' ? distance : 0
  );

  useEffect(() => {
    translateX.value = withDelay(
      delay,
      withSpring(0, {
        damping: 15,
        stiffness: 150,
        mass: 1,
      })
    );
    translateY.value = withDelay(
      delay,
      withSpring(0, {
        damping: 15,
        stiffness: 150,
        mass: 1,
      })
    );
  }, [translateX, translateY, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

export default SlideIn;
