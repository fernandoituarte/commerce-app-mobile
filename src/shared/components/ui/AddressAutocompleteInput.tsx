import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { useTheme, radius, spacing, typography, fonts } from "@/core/theme";
import { searchAddresses, type AddressSuggestion } from "@/shared/services/mapbox-geocoding.service";

interface AddressAutocompleteInputProps extends Omit<TextInputProps, "onChangeText" | "value" | "style"> {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  onSelectAddress?: (suggestion: AddressSuggestion) => void;
  error?: string;
}

const DEBOUNCE_MS = 350;

export function AddressAutocompleteInput({
  label,
  value,
  onChangeText,
  onSelectAddress,
  error,
  onFocus,
  onBlur,
  ...rest
}: AddressAutocompleteInputProps) {
  const theme = useTheme();
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleChangeText = (text: string) => {
    onChangeText(text);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (text.trim().length < 3) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const currentId = ++requestIdRef.current;
    debounceRef.current = setTimeout(async () => {
      const results = await searchAddresses(text);
      if (requestIdRef.current === currentId) {
        setSuggestions(results);
        setLoading(false);
      }
    }, DEBOUNCE_MS);
  };

  const handleSelect = (suggestion: AddressSuggestion) => {
    onChangeText(suggestion.placeName);
    onSelectAddress?.(suggestion);
    setSuggestions([]);
    setFocused(false);
  };

  const showDropdown = focused && (loading || suggestions.length > 0);

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: theme.text }]}>{label}</Text>}

      <TextInput
        value={value}
        onChangeText={handleChangeText}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          // Delay so a tap on a suggestion row registers before the list unmounts.
          setTimeout(() => setFocused(false), 150);
          onBlur?.(e);
        }}
        placeholderTextColor={theme.textMuted}
        autoCapitalize="none"
        style={[
          styles.input,
          {
            backgroundColor: theme.surfaceAlt,
            color: theme.text,
            borderColor: error ? theme.danger : theme.border,
          },
        ]}
        {...rest}
      />

      {error && <Text style={[typography.caption, { color: theme.danger, marginTop: 4 }]}>{error}</Text>}

      {showDropdown && (
        <View style={[styles.dropdown, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {loading ? (
            <View style={styles.dropdownItem}>
              <ActivityIndicator size="small" color={theme.primary} />
            </View>
          ) : (
            suggestions.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => handleSelect(s)}
                style={({ pressed }) => [
                  styles.dropdownItem,
                  { borderBottomColor: theme.border },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text style={[typography.bodySm, { color: theme.text }]} numberOfLines={2}>
                  {s.placeName}
                </Text>
              </Pressable>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  label: { marginBottom: 6, fontSize: 14, fontFamily: fonts.medium },
  input: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  dropdown: {
    marginTop: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
