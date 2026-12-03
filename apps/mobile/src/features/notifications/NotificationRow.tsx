import type { NotificationResponse } from '@kanban/shared';
import { Pressable, Text, View } from 'react-native';
import { Button, spacing, typography, useTheme, type IconName } from '../../ui';
import { Icon } from '../../ui/Icon';
import type { DatePreferences } from '../cards/metadata/dates';
import { notificationDestination } from './decoder';
import { notificationTime } from './grouping';
export const notificationLabels = {
  CARD_ASSIGNED: 'Assigned to a card',
  COMMENT_MENTIONED: 'You were mentioned',
  WORKSPACE_INVITED: 'Workspace invitation',
  BOARD_INVITED: 'Board invitation',
  MEMBERSHIP_CHANGED: 'Membership changed',
  DUE_REMINDER: 'Deadline approaching',
} as const;
const icons: Record<string, IconName> = {
  CARD_ASSIGNED: 'document',
  COMMENT_MENTIONED: 'info',
  WORKSPACE_INVITED: 'account',
  BOARD_INVITED: 'boards',
  MEMBERSHIP_CHANGED: 'account',
  DUE_REMINDER: 'clock',
};
export function NotificationRow({
  item,
  preferences,
  disabled,
  pending = false,
  opening = false,
  onOpen,
  onRead,
}: {
  item: NotificationResponse;
  preferences: DatePreferences;
  disabled: boolean;
  pending?: boolean;
  opening?: boolean;
  onOpen: (item: NotificationResponse) => void;
  onRead: (item: NotificationResponse) => void;
}) {
  const c = useTheme();
  const unavailable = item.isUnavailable;
  const label = unavailable
    ? 'No longer available'
    : notificationLabels[item.kind];
  const actor = unavailable ? null : item.actor;
  const scope =
    unavailable || !item.context
      ? ''
      : item.context.cardId
        ? 'Card update'
        : item.context.boardId
          ? 'Board update'
          : item.context.workspaceId
            ? 'Workspace update'
            : '';
  const time = notificationTime(item.createdAt, preferences);
  const exactTime = `${time.absolute}. Server timestamp ${item.createdAt}`;
  const unread = item.readAt === null;
  const canOpen = !!notificationDestination(item);
  const meta = [
    actor ? (actor.isDeleted ? 'Deleted user' : actor.displayName) : null,
    scope || null,
    time.short,
  ]
    .filter(Boolean)
    .join(' · ');
  const content = (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <Icon
        name={unavailable ? 'info' : (icons[item.kind] ?? 'info')}
        size={20}
        color={c.textSecondary}
      />
      <View style={{ flex: 1, minWidth: 0, gap: spacing.xs }}>
        <Text numberOfLines={1} style={[typography.strong, { color: c.text }]}>
          {label}
        </Text>
        <Text numberOfLines={2} style={[typography.body, { color: c.text }]}>
          {item.summary}
        </Text>
        <Text
          numberOfLines={1}
          accessibilityLabel={exactTime}
          style={[typography.caption, { color: c.textSecondary }]}
        >
          {meta}
        </Text>
        {!canOpen && !unavailable && (
          <Text style={[typography.caption, { color: c.textMuted }]}>
            No page to open
          </Text>
        )}
      </View>
    </View>
  );
  return (
    <View style={{ paddingVertical: spacing.md, gap: spacing.xs }}>
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
      >
        {canOpen ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open notification: ${unread ? 'Unread. ' : ''}${label}. ${actor ? (actor.isDeleted ? 'Deleted user' : actor.displayName) + '. ' : ''}${item.summary}. ${scope}. ${exactTime}`}
            accessibilityState={{ disabled, busy: opening }}
            disabled={disabled}
            onPress={() => onOpen(item)}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: 0,
              minHeight: 48,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            {content}
          </Pressable>
        ) : (
          <View style={{ flex: 1, minWidth: 0 }}>{content}</View>
        )}
        {unread && (
          <View
            style={{ alignItems: 'flex-end', gap: spacing.xs, flexShrink: 0 }}
          >
            <View
              accessible={false}
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: c.primary,
              }}
            />
            <Button
              label="Read"
              accessibilityLabel={'Mark as read: ' + item.summary}
              variant="link"
              disabled={disabled}
              loading={pending}
              onPress={() => onRead(item)}
            />
          </View>
        )}
      </View>
      {opening && (
        <Text
          accessibilityLiveRegion="polite"
          style={[typography.caption, { color: c.textSecondary }]}
        >
          Opening notification…
        </Text>
      )}
    </View>
  );
}
