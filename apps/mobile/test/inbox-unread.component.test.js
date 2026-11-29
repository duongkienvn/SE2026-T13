/* global jest, test, expect, afterEach */
import { useEffect } from 'react';
import { URL } from 'node:url';
import { Text } from 'react-native';
import TabsLayout from '../src/app/(private)/(tabs)/_layout';
import { notification } from './notifications/fixtures';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import { focusManager, onlineManager, useQuery } from '@tanstack/react-query';
import {
  InboxUnreadProvider,
  useInboxUnread,
} from '../src/features/notifications/InboxUnreadProvider';
import { unreadOptions } from '../src/features/notifications/queries';
import { inboxCommands } from '../src/features/notifications/mutations';
import { queryKeys } from '../src/infrastructure/query/keys';
import {
  useMobileData,
  DataProvider,
} from '../src/infrastructure/query/DataProvider';
import { SessionProvider } from '../src/infrastructure/auth/SessionProvider';
import { createSessionManager } from '../src/infrastructure/auth/session-manager';
import { createCredentialStore } from '../src/infrastructure/auth/credential-store';
import { createMobileDataLayer } from '../src/infrastructure/query/data-layer';
import { createHttpClient } from '../src/infrastructure/api/client';
import {
  FakeTime,
  FakeSessionApi,
  MemorySecureStore,
  USER_A,
  USER_B,
  loginResponse,
  user,
} from './auth/support';

const mockMounted = jest.fn();
jest.mock('expo-router/native-tabs', () => {
  const { View, Text } = jest.requireActual('react-native');
  const NativeTabs = ({ children }) => <View>{children}</View>;
  const Trigger = ({ children, accessibilityLabel }) => (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </View>
  );
  Trigger.Label = ({ children }) => <Text>{children}</Text>;
  Trigger.Icon = () => null;
  Trigger.Badge = ({ children }) => (
    <Text testID="native-badge">{children}</Text>
  );
  NativeTabs.Trigger = Trigger;
  return { NativeTabs };
});
jest.mock('expo-network', () => ({
  getNetworkStateAsync: async () => ({ isConnected: true }),
  addNetworkStateListener: () => ({ remove() {} }),
}));
function wire(data, status = 200) {
  return {
    ok: status === 200,
    status,
    headers: {
      get: (n) =>
        n === 'content-type'
          ? 'application/json'
          : n === 'retry-after'
            ? '60'
            : null,
    },
    text: async () =>
      JSON.stringify({
        success: status === 200,
        statusCode: status,
        message: 'OK',
        data,
      }),
  };
}
function Probe() {
  useEffect(() => {
    mockMounted();
  }, []);
  const count = useInboxUnread();
  return (
    <Text testID="unread">
      {count === undefined ? 'unavailable' : String(count)}
    </Text>
  );
}
function CountObserver({ identity }) {
  const data = useMobileData();
  useQuery(unreadOptions(data, identity));
  return null;
}
async function setup(override) {
  focusManager.setFocused(false);
  const clock = new FakeTime(),
    api = new FakeSessionApi();
  api.auto = (token) => ({
    kind: 'verified',
    user: user(token === loginResponse(USER_A).accessToken ? USER_A : USER_B),
  });
  const manager = createSessionManager({
    store: createCredentialStore(new MemorySecureStore()),
    api,
    clock,
    timers: clock,
  });
  await manager.establishSession(loginResponse(USER_A));
  let count = 4,
    extra = false;
  const requests = [];
  const data = createMobileDataLayer(
    manager,
    createHttpClient({
      baseUrl: new URL('https://badge.example.test/api'),
      fetch: async (input, init) => {
        const url = new URL(input);
        requests.push(url.pathname);
        const custom = override?.(url, init);
        if (custom) return custom;
        if (url.pathname.endsWith('/unread-count')) return wire({ count });
        if (url.pathname.endsWith('/read')) {
          count -= 1;
          return wire(notification(1, { readAt: '2026-11-29T00:00:00.000Z' }));
        }
        if (url.pathname.endsWith('/read-all')) {
          count = 0;
          return wire({ updatedCount: 4 });
        }
        return wire({}, 404);
      },
    }),
    clock,
  );
  data.queryClient.setDefaultOptions({
    queries: { gcTime: Infinity, retry: false },
  });
  const identity = () => data.getIdentity();
  const tree = () => (
    <SessionProvider manager={manager}>
      <DataProvider layer={data}>
        <InboxUnreadProvider>
          <Probe />
          <TabsLayout />
          {extra && <CountObserver identity={identity()} />}
        </InboxUnreadProvider>
      </DataProvider>
    </SessionProvider>
  );
  const view = await render(tree());
  await act(() => {
    focusManager.setFocused(true);
    onlineManager.setOnline(true);
  });
  return {
    manager,
    data,
    clock,
    identity,
    requests,
    count: (n) => {
      count = n;
    },
    addObserver: async () => {
      extra = true;
      await view.rerender(tree());
    },
    dispose: async () => {
      await view.unmount();
      data.dispose();
      manager.dispose();
    },
  };
}
const expectCount = (n) =>
  waitFor(() =>
    expect(screen.getByTestId('unread').props.children).toBe(String(n)),
  );
afterEach(() => {
  onlineManager.setOnline(true);
  focusManager.setFocused(true);
});

test('real count is shared across observers, reconciles read-all and coalesced hints without polling', async () => {
  const env = await setup();
  try {
    await expectCount(4);
    await env.addObserver();
    expect(
      env.requests.filter((p) => p.endsWith('/unread-count')),
    ).toHaveLength(1);
    await act(async () => {
      await inboxCommands(env.data, env.identity()).readAll();
    });
    await expectCount(0);
    env.count(7);
    await act(async () => {
      const pending = Array.from({ length: 20 }, () =>
        env.data.invalidateHints(env.identity(), [
          queryKeys.notifications(env.identity()),
        ]),
      );
      env.clock.advance(50);
      await Promise.all(pending);
    });
    await expectCount(7);
    const reads = env.requests.length;
    await act(() => env.clock.advance(10 * 60_000));
    expect(env.requests).toHaveLength(reads);
  } finally {
    await env.dispose();
  }
});

test.each(['offline', 'background'])(
  'hides and fences count while %s; reconnect/foreground revalidates',
  async (mode) => {
    const env = await setup();
    try {
      await expectCount(4);
      await act(() =>
        mode === 'offline'
          ? onlineManager.setOnline(false)
          : focusManager.setFocused(false),
      );
      await expectCount('unavailable');
      env.count(2);
      await act(() =>
        mode === 'offline'
          ? onlineManager.setOnline(true)
          : focusManager.setFocused(true),
      );
      await expectCount(2);
    } finally {
      await env.dispose();
    }
  },
);

test.each([403, 429, 500])(
  'does not invent a zero or retain cached count after HTTP %s',
  async (status) => {
    let fail = false;
    const env = await setup((url) =>
      fail && url.pathname.endsWith('/unread-count')
        ? wire({}, status)
        : undefined,
    );
    try {
      await expectCount(4);
      fail = true;
      await act(async () => {
        await env.data.invalidate(env.identity(), [
          queryKeys.notifications(env.identity()),
        ]);
      });
      await expectCount('unavailable');
      const reads = env.requests.length;
      await act(() => env.clock.advance(10_000));
      expect(env.requests).toHaveLength(reads);
    } finally {
      await env.dispose();
    }
  },
);

test.each([USER_A, USER_B])(
  'new session %s and logout cannot publish a previous-generation count',
  async (nextUser) => {
    mockMounted.mockClear();
    let delayed,
      hold = true;
    const env = await setup((url) =>
      url.pathname.endsWith('/unread-count') && hold
        ? new Promise((resolve) => {
            delayed = resolve;
          })
        : undefined,
    );
    try {
      await waitFor(() => expect(delayed).toBeDefined());
      await expectCount('unavailable');
      const previousIdentity = env.identity();
      expect(
        env.data.queryClient.getQueryState(
          queryKeys.unreadCount(previousIdentity),
        ),
      ).toBeDefined();
      hold = false;
      env.count(1);
      await act(async () => {
        await env.manager.establishSession(loginResponse(nextUser));
      });
      await expectCount(1);
      await act(async () => delayed(wire({ count: 99 })));
      await expectCount(1);
      expect(mockMounted).toHaveBeenCalledTimes(1);
      const logoutIdentity = env.identity();
      expect(
        env.data.queryClient.getQueryData(
          queryKeys.unreadCount(logoutIdentity),
        ),
      ).toBe(1);
      await act(async () => env.manager.logout());
      await expectCount('unavailable');
      for (const identity of [previousIdentity, logoutIdentity]) {
        expect(
          env.data.queryClient.getQueryState(queryKeys.unreadCount(identity)),
        ).toBeUndefined();
      }
    } finally {
      await env.dispose();
    }
  },
);

test('native tabs retain four labels, exact accessibility count and compact badge; single read reconciles', async () => {
  const env = await setup();
  try {
    await expectCount(4);
    expect(screen.getAllByRole('button')).toHaveLength(4);
    expect(
      screen.getByRole('button', { name: 'Inbox, 4 unread notifications' }),
    ).toBeTruthy();
    expect(screen.getByTestId('native-badge').props.children).toBe('4');
    await act(async () => {
      await inboxCommands(env.data, env.identity()).read(notification(1).id);
    });
    await expectCount(3);
    env.count(101);
    await act(async () => {
      await env.data.invalidate(env.identity(), [
        queryKeys.notifications(env.identity()),
      ]);
    });
    await expectCount(101);
    expect(screen.getByTestId('native-badge').props.children).toBe('99+');
    expect(
      screen.getByRole('button', { name: 'Inbox, 101 unread notifications' }),
    ).toBeTruthy();
    await act(async () => {
      await inboxCommands(env.data, env.identity()).readAll();
    });
    await expectCount(0);
    expect(screen.queryByTestId('native-badge')).toBeNull();
  } finally {
    await env.dispose();
  }
});

test('an offline transition fences an already in-flight count', async () => {
  let finish,
    hold = true;
  const env = await setup((url) =>
    url.pathname.endsWith('/unread-count') && hold
      ? new Promise((resolve) => {
          finish = resolve;
        })
      : undefined,
  );
  try {
    await waitFor(() => expect(finish).toBeDefined());
    await act(() => onlineManager.setOnline(false));
    await act(async () => finish(wire({ count: 88 })));
    await expectCount('unavailable');
    expect(screen.queryByTestId('native-badge')).toBeNull();
    hold = false;
    env.count(2);
    await act(() => onlineManager.setOnline(true));
    await expectCount(2);
  } finally {
    await env.dispose();
  }
});
