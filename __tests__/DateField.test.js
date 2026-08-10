import React from 'react';
import {act, create} from 'react-test-renderer';

import DateField from '../src/DateField';

global.IS_REACT_ACT_ENVIRONMENT = true;

function pressableByLabel(root, accessibilityLabel) {
  return root.findAllByProps({accessibilityLabel}).find(node => typeof node.props.onPress === 'function');
}

describe('native DateField', () => {
  test('opens a calendar and returns the selected ISO date', () => {
    const onChangeText = jest.fn();
    let calendar;

    act(() => {
      calendar = create(
        <DateField
          accessibilityLabel="Dog birth date"
          maximumDate="2025-06-30"
          onChangeText={onChangeText}
          placeholder="YYYY-MM-DD"
          value="2025-06-03"
        />,
      );
    });

    act(() => {
      pressableByLabel(calendar.root, 'Dog birth date').props.onPress();
    });

    expect(calendar.root.findByProps({accessibilityRole: 'header'}).props.children).toBe('June 2025');
    expect(pressableByLabel(calendar.root, 'Choose July 1, 2025').props.accessibilityState.disabled).toBe(true);

    act(() => {
      pressableByLabel(calendar.root, 'Choose June 12, 2025').props.onPress();
    });

    expect(onChangeText).toHaveBeenCalledWith('2025-06-12');
  });
});
