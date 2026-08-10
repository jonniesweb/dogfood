import React from 'react';
import {StyleSheet} from 'react-native';

export default function DateField({
  accessibilityLabel,
  maximumDate,
  minimumDate,
  onChangeText,
  placeholder,
  style,
  value,
}) {
  const handleInput = event => onChangeText(event.currentTarget.value);

  return (
    <input
      aria-label={accessibilityLabel}
      max={maximumDate}
      min={minimumDate}
      onChange={handleInput}
      onInput={handleInput}
      placeholder={placeholder}
      style={StyleSheet.flatten(style)}
      type="date"
      value={value}
    />
  );
}
