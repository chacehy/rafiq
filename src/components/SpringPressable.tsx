import React from 'react';
import { Pressable, PressableProps } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, useReducedMotion } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SpringPressable({ children, style, ...props }: PressableProps & { children?: React.ReactNode }) {
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...props}
      onPressIn={(e) => { if (!reduced) scale.value = withSpring(0.96, { damping: 15, stiffness: 400 }); props.onPressIn?.(e); }}
      onPressOut={(e) => { if (!reduced) scale.value = withSpring(1, { damping: 15, stiffness: 400 }); props.onPressOut?.(e); }}
      style={[animatedStyle, style as object]}
    >
      {children}
    </AnimatedPressable>
  );
}
