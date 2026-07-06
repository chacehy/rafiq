import React from 'react';
import {
  View, Text, Pressable, TextInput, StyleSheet, ViewStyle, StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';
import { SpringPressable } from './SpringPressable';

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <SafeAreaView style={[styles.screen, style]} edges={['top']}>{children}</SafeAreaView>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title, onPress, variant = 'primary', disabled,
}: { title: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean }) {
  return (
    <SpringPressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        variant === 'primary' && { backgroundColor: colors.accent },
        variant === 'ghost' && { backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.border },
        variant === 'danger' && { backgroundColor: colors.danger },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={styles.btnText}>{title}</Text>
    </SpringPressable>
  );
}

export function TextField(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor={colors.textDim}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <SpringPressable onPress={onPress} style={[styles.chip, selected && { backgroundColor: colors.accentDim, borderColor: colors.accent }]}>
      <Text style={{ color: selected ? colors.text : colors.textDim, fontSize: 13 }}>{label}</Text>
    </SpringPressable>
  );
}

export function EmptyState({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="paw-outline" size={44} color={colors.border} style={{ marginBottom: spacing.md }} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
      {action ? <View style={{ marginTop: spacing.md }}>{action}</View> : null}
    </View>
  );
}

export function Avatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: size / 2.5 }}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

export function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={n <= rounded ? 'star' : 'star-outline'}
          size={14}
          color={colors.accent}
          style={{ marginRight: 1 }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginBottom: spacing.sm },
  btn: { paddingVertical: 12, paddingHorizontal: spacing.lg, borderRadius: 999, alignItems: 'center' },
  btnText: { color: colors.text, fontWeight: '600', fontSize: 15 },
  input: { backgroundColor: colors.surfaceHigh, color: colors.text, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 15 },
  fieldLabel: { color: colors.textDim, fontSize: 13, marginBottom: spacing.xs },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, marginRight: spacing.sm, marginBottom: spacing.sm },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  emptySub: { color: colors.textDim, fontSize: 14, textAlign: 'center', marginTop: spacing.sm },
});
