/**
 * FilterChip Component
 * Chip for filter selection
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { Chip, useTheme } from 'react-native-paper';
import { spacing } from '@/constants/spacing';

export interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: string;
}

export const FilterChip: React.FC<FilterChipProps> = ({
  label,
  selected,
  onPress,
  icon,
}) => {
  const theme = useTheme();

  return (
    <Chip
      selected={selected}
      onPress={onPress}
      {...(icon && { icon })}
      style={[
        styles.chip,
        selected && {
          backgroundColor: theme.colors.primaryContainer,
        },
      ]}
      textStyle={[
        styles.chipText,
        selected && {
          color: theme.colors.onPrimaryContainer,
        },
      ]}
      mode={selected ? 'flat' : 'outlined'}
    >
      {label}
    </Chip>
  );
};

const styles = StyleSheet.create({
  chip: {
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipText: {
    fontSize: 14,
  },
});

export default FilterChip;
