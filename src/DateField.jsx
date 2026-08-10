import React from 'react';
import {TextInput} from 'react-native';

export default function DateField({maximumDate: _maximumDate, minimumDate: _minimumDate, ...props}) {
  return (
    <TextInput
      autoCapitalize="none"
      autoCorrect={false}
      maxLength={10}
      selectTextOnFocus
      {...props}
    />
  );
}
