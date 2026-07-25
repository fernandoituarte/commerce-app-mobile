import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  type TextInputProps,
} from "react-native";
import { colors, fonts, useTheme } from "../../../core/theme";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  /** Show eye-toggle for password fields */
  isPassword?: boolean;
}

export function Input({
  label,
  error,
  isPassword = false,
  style,
  ...rest
}: InputProps) {
  const [secureEntry, setSecureEntry] = useState(isPassword);
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      )}

      <View style={styles.inputWrapper}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.surfaceAlt,
              color: theme.text,
              borderColor: error ? theme.danger : theme.border,
            },
            style,
          ]}
          placeholderTextColor={theme.textMuted}
          secureTextEntry={secureEntry}
          autoCapitalize="none"
          {...rest}
        />

        {isPassword && (
          <TouchableOpacity
            style={styles.eyeToggle}
            onPress={() => setSecureEntry((prev) => !prev)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.eyeText, { color: theme.textMuted }]}>
              {secureEntry ? "Show" : "Hide"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: "100%",
  },
  label: {
    marginBottom: 6,
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  inputWrapper: {
    position: "relative",
  },
  input: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  eyeToggle: {
    position: "absolute",
    right: 12,
    top: 14,
  },
  eyeText: {
    fontSize: 14,
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: colors.error,
  },
});
