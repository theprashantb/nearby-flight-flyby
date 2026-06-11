import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Text } from '@/src/components/m3/Surface';
import { M3Colors, M3Shape } from '@/src/theme/m3';

interface TextFieldProps extends TextInputProps {
  label: string;
}

export function TextField({ label, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.container,
          {
            borderColor: focused ? M3Colors.primary : M3Colors.outline,
            borderWidth: focused ? 2 : 1,
          },
        ]}
      >
        <Text
          variant="bodySmall"
          color={focused ? 'primary' : 'onSurfaceVariant'}
        >
          {label}
        </Text>
        <TextInput
          placeholderTextColor={M3Colors.onSurfaceVariant}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, style]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  container: {
    borderRadius: M3Shape.extraSmall,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: M3Colors.surfaceContainerHighest,
  },
  input: {
    color: M3Colors.onSurface,
    fontSize: 16,
    paddingVertical: 4,
    margin: 0,
  },
});
