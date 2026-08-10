import React from 'react';
import {requireNativeComponent} from 'react-native';

const NativeDatePicker = requireNativeComponent('DatePicker');

export default function DateField({accessibilityLabel, onChangeText, ...props}) {
  return (
    <NativeDatePicker
      {...props}
      fieldLabel={accessibilityLabel}
      onChange={event => onChangeText(event.nativeEvent.value)}
    />
  );
}
