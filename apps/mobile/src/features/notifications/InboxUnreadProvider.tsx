import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { focusManager, useQuery } from '@tanstack/react-query';
import { useSessionSnapshot } from '../../infrastructure/auth/SessionProvider';
import { sameIdentity } from '../../infrastructure/api/session-client';
import { useMobileData } from '../../infrastructure/query/DataProvider';
import { queryKeys } from '../../infrastructure/query/keys';
import {
  canRetryWorkspace,
  useWorkspaceOnline,
  useWorkspaceRetryReady,
} from '../workspaces/status';
import { inboxCommands } from './mutations';
import { unreadOptions } from './queries';
import { inboxCooldown } from './retry';

// A presentation projection of the existing query, never an independent count store.
// Navigation-only galleries have no provider and cannot invent a badge.
const InboxUnreadContext = createContext<number | undefined>(undefined);
const subscribeFocus = focusManager.subscribe.bind(focusManager);
const foregroundSnapshot = () => focusManager.isFocused();
const idleMutation = {
  pending: null,
  mustReview: false,
  error: null,
  errorUpdatedAt: 0,
};
const idleSnapshot = () => idleMutation;
const idleSubscribe = () => () => {};

export function useInboxUnread() {
  return useContext(InboxUnreadContext);
}

/** App-lifetime observer: no list request, polling, socket or push subscription. */
export function InboxUnreadProvider({ children }: { children: ReactNode }) {
  const session = useSessionSnapshot(),
    data = useMobileData();
  const userId =
    session.status === 'authenticated' ? session.user.id : undefined;
  const generation = session.generation;
  const identity = useMemo(
    () => (userId ? { userId, generation } : null),
    [userId, generation],
  );
  const foreground = useSyncExternalStore(subscribeFocus, foregroundSnapshot);
  const online = useWorkspaceOnline();
  const commands = identity ? inboxCommands(data, identity) : null;
  const mutation = useSyncExternalStore(
    commands?.subscribe ?? idleSubscribe,
    commands?.getSnapshot ?? idleSnapshot,
  );
  const budget = identity ? inboxCooldown(data, identity, 'count') : undefined;
  const ready = useWorkspaceRetryReady(budget?.error, budget?.updatedAt ?? 0);
  const eligible =
    !!identity &&
    sameIdentity(identity, data.getIdentity()) &&
    foreground &&
    online;
  const writable = eligible && !mutation.pending && !mutation.mustReview;
  const query = useQuery({
    ...unreadOptions(data, identity),
    enabled: ({ state }) =>
      writable && ready && canRetryWorkspace(state.error, state.errorUpdatedAt),
  });
  useEffect(() => {
    // A late response from before offline/background must not restore the cue.
    if (!eligible && identity && sameIdentity(identity, data.getIdentity()))
      data.evict(identity, [queryKeys.unreadCount(identity)]);
  }, [data, identity, eligible]);
  const count =
    writable &&
    query.isSuccess &&
    !query.isFetching &&
    !query.isPaused &&
    identity &&
    data.resources.readable(queryKeys.unreadCount(identity))
      ? query.data
      : undefined;
  // Keep children at a stable position across sign-in/out: pending deep links
  // and the navigation return-target owner must not be remounted by this cue.
  return (
    <InboxUnreadContext.Provider value={count}>
      {children}
    </InboxUnreadContext.Provider>
  );
}
