/* global test, expect */
import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { TextField, ThemeContext, palettes } from '../src/ui';

test.each(['light', 'dark'])(
  'invalid fields retain their error cue while focused in %s',
  async (mode) => {
    await render(
      <ThemeContext.Provider value={mode}>
        <TextField label="Board name" value="" error="Enter a Board name." />
      </ThemeContext.Provider>,
    );
    const field = screen.getByLabelText('Board name');
    await fireEvent(field, 'focus', { nativeEvent: {} });
    expect(StyleSheet.flatten(field.parent.props.style).borderColor).toBe(
      palettes[mode].danger,
    );
    expect(field.props.accessibilityHint).toBe('Enter a Board name.');
    expect(
      screen.getByText('Enter a Board name.').props.accessibilityLiveRegion,
    ).toBe('polite');
  },
);
