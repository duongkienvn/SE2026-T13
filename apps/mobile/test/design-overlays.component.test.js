/* global jest, test, expect */
import React from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { BottomSheet } from '../src/ui';

function modal(node) {
  if (typeof node !== 'object' || node === null) return undefined;
  if (node.props?.onRequestClose) return node;
  return node.children.map(modal).find(Boolean);
}

test('shared sheets respect reduced motion by default and have an explicit close target', async () => {
  const preference = jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockResolvedValue(true);
  const close = jest.fn();
  try {
    const view = await render(
      <BottomSheet visible title="Board filters" onDismiss={close}>
        <Text>Any member</Text>
      </BottomSheet>,
    );
    await waitFor(() => expect(preference).toHaveBeenCalled());
    expect(modal(view.container).props.animationType).toBe('none');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Close Board filters' }),
    );
    expect(close).toHaveBeenCalledTimes(1);
  } finally {
    preference.mockRestore();
  }
});

test('shared sheets enable fade after the asynchronous reduced-motion preference resolves false', async () => {
  let resolvePreference;
  const preference = jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockReturnValue(
      new Promise((resolve) => {
        resolvePreference = resolve;
      }),
    );
  try {
    const view = await render(
      <BottomSheet visible title="Board filters" onDismiss={jest.fn()}>
        <Text>Any member</Text>
      </BottomSheet>,
    );
    expect(preference).toHaveBeenCalled();
    expect(modal(view.container).props.animationType).toBe('none');
    await act(async () => resolvePreference(false));
    await waitFor(() =>
      expect(modal(view.container).props.animationType).toBe('fade'),
    );
  } finally {
    preference.mockRestore();
  }
});
