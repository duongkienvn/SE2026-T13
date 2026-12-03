/* global jest, test, expect */
import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import {
  NotificationRow,
  notificationLabels,
} from '../src/features/notifications/NotificationRow';
import { ThemeContext } from '../src/ui';
import { notification } from './notifications/fixtures';
const preferences = { timeZone: 'UTC', dateFormat: 'YYYY-MM-DD' };
let mockMetrics = { width: 390, height: 844, fontScale: 1, scale: 3 };
jest.mock('react-native', () => {
  const native = jest.requireActual('react-native');
  return Object.create(Object.getPrototypeOf(native), {
    ...Object.getOwnPropertyDescriptors(native),
    useWindowDimensions: { value: () => mockMetrics },
  });
});
test.each([320, 390, 768])(
  'long native rows retain accessible actions at width %s and large font scale',
  async (width) => {
    mockMetrics = { ...mockMetrics, width, fontScale: 2 };
    const item = notification(1, { summary: '長い通知 😀 '.repeat(60) });
    const mark = jest.fn();
    await render(
      <NotificationRow
        item={item}
        preferences={preferences}
        onOpen={jest.fn()}
        onRead={mark}
        disabled={false}
      />,
    );
    expect(screen.getByText(item.summary)).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Mark as read: ' + item.summary }),
    );
    expect(mark).toHaveBeenCalledWith(item);
    mockMetrics = { ...mockMetrics, fontScale: 1 };
  },
);
test('an actionable row exposes the exact absolute server instant to screen readers', async () => {
  const item = notification(1, { createdAt: '2026-11-19T01:00:12.345Z' });
  await render(
    <NotificationRow
      item={item}
      preferences={preferences}
      onOpen={jest.fn()}
      onRead={jest.fn()}
      disabled={false}
    />,
  );
  expect(
    screen.getByRole('button', { name: /Open notification:/ }).props
      .accessibilityLabel,
  ).toContain(item.createdAt);
});

test('Open notification and Read are independent sibling targets of at least 48dp', async () => {
  const item = notification();
  const open = jest.fn(),
    mark = jest.fn();
  await render(
    <NotificationRow
      item={item}
      preferences={preferences}
      disabled={false}
      onOpen={open}
      onRead={mark}
    />,
  );
  const preview = screen.getByRole('button', { name: /^Open notification:/ });
  const read = screen.getByRole('button', {
    name: 'Mark as read: ' + item.summary,
  });
  expect(
    within(preview).queryByRole('button', { name: /^Mark as read:/ }),
  ).toBeNull();
  expect(read.parent.parent).toBe(preview.parent);
  expect(preview.parent).toHaveStyle({ flexDirection: 'row' });
  expect(preview).toHaveStyle({ flex: 1, minWidth: 0, minHeight: 48 });
  expect(read.parent).toHaveStyle({ flexShrink: 0 });
  expect(read).toHaveStyle({ minWidth: 48, minHeight: 48 });
  await fireEvent.press(read);
  expect(mark).toHaveBeenCalledWith(item);
  expect(open).not.toHaveBeenCalled();
  await fireEvent.press(preview);
  expect(open).toHaveBeenCalledWith(item);
  expect(mark).toHaveBeenCalledTimes(1);
});

test('opening is announced and disabled or pending row actions remain blocked', async () => {
  const item = notification(),
    open = jest.fn(),
    mark = jest.fn();
  const view = (props) => (
    <NotificationRow
      item={item}
      preferences={preferences}
      onOpen={open}
      onRead={mark}
      {...props}
    />
  );
  const mounted = await render(view({ disabled: true, opening: true }));
  expect(
    screen.getByText('Opening notification…').props.accessibilityLiveRegion,
  ).toBe('polite');
  const preview = screen.getByRole('button', { name: /^Open notification:/ });
  expect(preview.props.accessibilityState.busy).toBe(true);
  await fireEvent.press(preview);
  await fireEvent.press(screen.getByRole('button', { name: /^Mark as read:/ }));
  expect(open).not.toHaveBeenCalled();
  expect(mark).not.toHaveBeenCalled();
  await mounted.rerender(view({ disabled: false, pending: true }));
  const read = screen.getByRole('button', { name: /^Mark as read:/ });
  expect(read).toBeDisabled();
  expect(read.props.accessibilityState.busy).toBe(true);
  await fireEvent.press(read);
  expect(mark).not.toHaveBeenCalled();
  expect(screen.queryByText('Opening notification…')).toBeNull();
});
test.each(['light', 'dark'])(
  'all six native kinds and plain Unicode summaries are accessible in %s',
  async (theme) => {
    const open = jest.fn(),
      mark = jest.fn();
    await render(
      <ThemeContext.Provider value={theme}>
        {Object.entries(notificationLabels).map(([kind], index) => (
          <NotificationRow
            key={kind}
            item={notification(index + 1, {
              kind,
              summary: 'カード 😀 <b>literal</b>',
            })}
            preferences={preferences}
            onOpen={open}
            onRead={mark}
            disabled={false}
          />
        ))}
      </ThemeContext.Provider>,
    );
    for (const label of Object.values(notificationLabels))
      expect(screen.getByText(label)).toBeTruthy();
    expect(screen.getAllByText('カード 😀 <b>literal</b>')).toHaveLength(6);
    await fireEvent.press(
      screen.getAllByRole('button', { name: /Open notification:/ })[0],
    );
    expect(open).toHaveBeenCalledTimes(1);
    await fireEvent.press(
      screen.getAllByRole('button', { name: /Mark as read:/ })[0],
    );
    expect(mark).toHaveBeenCalledTimes(1);
  },
);
test('unavailable/null targets never navigate and unavailable rows hide leaked actor/context', async () => {
  const open = jest.fn(),
    mark = jest.fn();
  await render(
    <>
      <NotificationRow
        item={notification(1, { isUnavailable: true })}
        preferences={preferences}
        onOpen={open}
        onRead={mark}
        disabled={false}
      />
      <NotificationRow
        item={notification(2, { actor: null, target: null })}
        preferences={preferences}
        onOpen={open}
        onRead={mark}
        disabled={false}
      />
    </>,
  );
  expect(screen.getByText('No longer available')).toBeTruthy();
  expect(screen.queryByText('Teammate')).toBeNull();
  expect(
    screen.queryByRole('button', { name: /Open notification:/ }),
  ).toBeNull();
  expect(screen.getAllByRole('button', { name: /Mark as read:/ })).toHaveLength(
    2,
  );
});
