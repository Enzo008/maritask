/**
 * CategoryBadge Component
 * Badge showing category with count
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';
import { Badge } from '../ui/Badge';

export interface CategoryBadgeProps {
  name: string;
  color: string;
  icon?: string;
  count?: number;
  showCount?: boolean;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  name,
  color,
  icon,
  count = 0,
  showCount = false,
}) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.badge, { backgroundColor: color + '20' }]}>
        {icon && (
          <MaterialCommunityIcons
            name={icon as any}
            size={iconSize.xs}
            color={color}
            style={styles.icon}
          />
        )}
        <Text
          variant="labelSmall"
          style={[styles.text, { color: theme.colors.onSurface }]}
        >
          {name}
        </Text>
      </View>
      {showCount && count > 0 && (
        <Badge count={count} size="small" style={styles.countBadge} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  icon: {
    marginRight: 2,
  },
  text: {
    fontWeight: '500',
  },
  countBadge: {
    marginLeft: spacing.xs,
  },
});

export default CategoryBadge;
