/* global test, expect */
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Button, Icon } from '../src/ui';

test('decorative icons leave the action as the single accessible named target', async () => {
  await render(
    <Button
      label="Board actions"
      variant="icon"
      onPress={() => {}}
      icon={<Icon name="more" />}
    />,
  );
  expect(screen.getAllByRole('button')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Board actions' })).toBeTruthy();
  expect(screen.queryAllByRole('image')).toHaveLength(0);
});
