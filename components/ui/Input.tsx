import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  type TextInputProps,
} from 'react-native';

type Props = {
  label: string;
  error?: string;
  hint?: string;
  secureToggle?: boolean;
} & TextInputProps;
// Note: onFocus and onBlur come from TextInputProps — destructured explicitly below to merge with internal handlers

export function Input({
  label,
  error,
  hint,
  secureToggle = false,
  secureTextEntry,
  onFocus: onFocusProp,
  onBlur: onBlurProp,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry ?? false);

  const borderColor = error ? '#EF4444' : focused ? '#2FA084' : 'transparent';
  const bgColor = error ? '#FFF5F5' : '#F5F5F5';

  return (
    <View style={styles.wrapper}>
      {!!label && (
        <Text style={styles.label}>{label}</Text>
      )}

      <View
        style={[
          styles.inputContainer,
          { borderColor, backgroundColor: bgColor },
          focused && !error && styles.focusedShadow,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={hidden}
          onFocus={(e) => { setFocused(true); onFocusProp?.(e); }}
          onBlur={(e) => { setFocused(false); onBlurProp?.(e); }}
          accessibilityLabel={label || undefined}
          {...rest}
        />
        {secureToggle && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            style={styles.toggleBtn}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={12}
          >
            <Text style={styles.toggleText}>{hidden ? 'Show' : 'Hide'}</Text>
          </Pressable>
        )}
      </View>

      {error ? (
        <Text
          style={styles.errorText}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  focusedShadow: {
    shadowColor: '#2FA084',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#0A0A0A',
  },
  toggleBtn: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#EF4444',
    marginTop: 2,
  },
  hintText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
});
