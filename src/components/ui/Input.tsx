/**
 * Input Component
 * Reusable text input with validation support
 */

import React, { useState } from 'react';
import { StyleSheet, View, ViewStyle, TextStyle } from 'react-native';
import { TextInput, Text, useTheme, HelperText } from 'react-native-paper';
import { spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';

export interface InputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  testID?: string;
  accessibilityLabel?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  disabled = false,
  required = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  secureTextEntry = false,
  leftIcon,
  rightIcon,
  onFocus,
  onBlur,
  style,
  inputStyle,
  testID,
  accessibilityLabel,
}) => {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const hasError = !!error;
  const showHelper = !!(error || helperText);

  return (
    <View style={[styles.container, style]}>
      <TextInput
        label={required ? `${label} *` : label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || ''}
        mode="outlined"
        error={hasError}
        disabled={disabled}
        multiline={multiline}
        numberOfLines={multiline ? numberOfLines : 1}
        maxLength={maxLength}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secureTextEntry}
        onFocus={handleFocus}
        onBlur={handleBlur}
        left={leftIcon ? <TextInput.Icon icon={() => leftIcon} /> : undefined}
        right={rightIcon ? <TextInput.Icon icon={() => rightIcon} /> : undefined}
        style={[styles.input, inputStyle]}
        outlineStyle={{
          borderColor: hasError
            ? theme.colors.error
            : isFocused
            ? theme.colors.primary
            : theme.colors.outline,
          borderWidth: isFocused ? 2 : 1,
        }}
        theme={{
          colors: {
            primary: theme.colors.primary,
            error: theme.colors.error,
            onSurfaceVariant: theme.colors.onSurfaceVariant,
          },
        }}
        {...(testID && { testID })}
        accessibilityLabel={accessibilityLabel || label}
        {...(helperText && { accessibilityHint: helperText })}
      />
      {showHelper && (
        <HelperText
          type={hasError ? 'error' : 'info'}
          visible={showHelper}
          style={styles.helperText}>
          {error || helperText}
        </HelperText>
      )}
      {maxLength && (
        <Text
          variant="bodySmall"
          style={[
            styles.characterCount,
            { color: theme.colors.onSurfaceVariant },
          ]}>
          {value.length}/{maxLength}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: 'transparent',
  },
  helperText: {
    paddingHorizontal: spacing.xs,
  },
  characterCount: {
    textAlign: 'right',
    marginTop: spacing.xs,
    ...typography.bodySmall,
  },
});

export default Input;
