/**
 * SmartListCard Component
 * Card for smart list navigation
 */

import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import { iconSize } from '@/constants/dimensions';
import { Card } from '../ui/Card';

export interface SmartListCardProps {
  title: string;
  count: number;
  icon: string;
  color: string;
  onPress: () => void;
}

export const SmartListCard: React.FC<SmartListCardProps> = ({
  title,
  count,
  icon,
  color,
  onPress,
}) => {
  const theme = useTheme();

  return (
    <Pressable onPress={onPress}>
      <Card variant="elevated" style={styles.container}>
        <View style={styles.content}>
          <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
            <MaterialCommunityIcons
              name={icon as any}
              size={iconSize.lg}
              color={color}
            />
          </View>

          <View style={styles.info}>
            <Text
              variant="titleMedium"
              style={[styles.title, { color: theme.colors.onSurface }]}
            >
              {title}
            </Text>
            <Text
              variant="bodyLarge"
              style={[styles.count, { color: theme.colors.onSurfaceVariant }]}
            >
              {count} {count === 1 ? 'task' : 'tasks'}
            </Text>
          </View>

          <MaterialCommunityIcons
            name="chevron-right"
            size={iconSize.md}
            color={theme.colors.onSurfaceVariant}
          />
        </View>
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.titleMedium,
  },
  count: {
    ...typography.bodyLarge,
  },
});

export default SmartListCard;
