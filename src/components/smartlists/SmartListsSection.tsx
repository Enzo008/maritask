/**
 * SmartListsSection Component
 * Section displaying smart lists
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { SmartListCounts } from '@/hooks/useSmartLists';
import { SmartListCard } from './SmartListCard';

export interface SmartListsSectionProps {
  counts: SmartListCounts;
  onNavigate: (listType: string) => void;
}

const SMART_LISTS = [
  {
    id: 'today',
    title: 'Today',
    icon: 'calendar-today',
    color: '#2196F3',
  },
  {
    id: 'upcoming',
    title: 'Upcoming',
    icon: 'calendar-clock',
    color: '#FF9800',
  },
  {
    id: 'overdue',
    title: 'Overdue',
    icon: 'alert-circle',
    color: '#F44336',
  },
  {
    id: 'highPriority',
    title: 'High Priority',
    icon: 'flag',
    color: '#E91E63',
  },
  {
    id: 'noDueDate',
    title: 'No Due Date',
    icon: 'calendar-blank',
    color: '#9E9E9E',
  },
  {
    id: 'completed',
    title: 'Completed',
    icon: 'check-circle',
    color: '#4CAF50',
  },
];

export const SmartListsSection: React.FC<SmartListsSectionProps> = ({
  counts,
  onNavigate,
}) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text
        variant="titleMedium"
        style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
      >
        Smart Lists
      </Text>

      {SMART_LISTS.map((list) => (
        <SmartListCard
          key={list.id}
          title={list.title}
          count={counts[list.id as keyof SmartListCounts]}
          icon={list.icon}
          color={list.color}
          onPress={() => onNavigate(list.id)}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.titleMedium,
    marginBottom: spacing.md,
  },
});

export default SmartListsSection;
