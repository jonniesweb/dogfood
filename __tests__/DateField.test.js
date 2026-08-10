import React from 'react';
import {act, create} from 'react-test-renderer';

import DateField from '../src/DateField';

global.IS_REACT_ACT_ENVIRONMENT = true;

describe('native DateField', () => {
  test('passes date limits to AppKit and returns the selected ISO date', () => {
    const onChangeText = jest.fn();
    let picker;

    act(() => {
      picker = create(
        <DateField
          accessibilityLabel="Dog birth date"
          maximumDate="2025-06-30"
          minimumDate="2020-01-01"
          onChangeText={onChangeText}
          placeholder="YYYY-MM-DD"
          value="2025-06-03"
        />,
      );
    });

    const nativePicker = picker.root.findByType('DatePicker');
    expect(nativePicker.props.fieldLabel).toBe('Dog birth date');
    expect(nativePicker.props.minimumDate).toBe('2020-01-01');
    expect(nativePicker.props.maximumDate).toBe('2025-06-30');

    act(() => {
      nativePicker.props.onChange({nativeEvent: {value: '2025-06-12'}});
    });

    expect(onChangeText).toHaveBeenCalledWith('2025-06-12');
  });
});
