/**
 * TimePicker Component
 * Time selection input with native picker
 */

import React, { useState } from 'react';
import { StyleSheet, View, Platform, Pressable } from 'react-native';
import { Text, useTheme, IconButton } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { spacing } from '@/constants/spacing';
import { iconSize } from '@/constants/dimensions';

export interface TimePickerProps {
  value: string | null; // HH:MM format (24h)
  onChange: (time: string | null) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
}

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  label = 'Time',
  error,
  disabled = false,
}) => {
  const theme = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  // Convert HH:MM string to Date object
  const getDateFromTime = (timeString: string | null): Date => {
    const now = new Date();
    if (!timeString) return now;
    
    const [hours, minutes] = timeString.split(':').map(Number);
    now.setHours(hours, minutes, 0, 0);
    return now;
  };

  // Convert Date object to HH:MM string
  const getTimeString = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (event.type === 'set' && selectedDate) {
      onChange(getTimeString(selectedDate));
    } else if (event.type === 'dismissed') {
      setShowPicker(false);
    }
  };

  const handlePress = () => {
    if (!disabled) {
      setShowPicker(true);
    }
  };

  const handleClear = () => {
    onChange(null);
  };

  const displayTime = value || 'Select time';

  return (
    <View style={styles.container}>
      {label && (
        <Text
          variant="labelMedium"
          style={[styles.label, { color: theme.colors.onSurfaceVariant }]}
        >
          {label}
        </Text>
      )}

      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.surfaceVariant,
            borderColor: error ? theme.colors.error : 'transparent',
          },
          disabled && styles.disabled,
        ]}
      >
        <MaterialCommunityIcons
          name="clock-outline"
          size={iconSize.md}
          color={theme.colors.onSurfaceVariant}
        />
        <Text
          variant="bodyLarge"
          style={[
            styles.timeText,
            {
              color: value ? theme.colors.onSurface : theme.colors.onSurfaceVariant,
            },
          ]}
        >
          {displayTime}
        </Text>

        {value && !disabled && (
          <IconButton
            icon="close"
            size={20}
            onPress={handleClear}
            iconColor={theme.colors.onSurfaceVariant}
          />
        )}
      </Pressable>

      {error && (
        <Text variant="bodySmall" style={[styles.error, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}

      {showPicker && (
        <DateTimePicker
          value={getDateFromTime(value)}
          mode="time"
          is24Hour={true}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeChange}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    marginBottom: spacing.xs,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.sm,
  },
  timeText: {
    flex: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    marginTop: spacing.xs,
  },
});

export default TimePicker;
