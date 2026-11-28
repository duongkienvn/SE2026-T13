import type { NotificationResponse } from '@kanban/shared';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import {
  Button,
  Icon,
  spacing,
  typography,
  useTheme,
  type IconName,
} from '../../ui';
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
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / Math.max(fontScale, 1) < 360;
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
  const body = (
    <View style={{ flexDirection: 'row', gap: spacing.sm, flex: 1 }}>
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          width: 36,
          height: 36,
          borderRadius: 0,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
        }}
      >
        <Icon
          name={unavailable ? 'info' : (icons[item.kind] ?? 'info')}
          size={20}
        />
      </View>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text style={[typography.strong, { color: c.text }]}>{label}</Text>
        {actor && (
          <Text style={[typography.supporting, { color: c.textSecondary }]}>
            {actor.isDeleted ? 'Deleted user' : actor.displayName}
          </Text>
        )}
        <Text style={[typography.body, { color: c.text }]}>{item.summary}</Text>
        {!!scope && (
          <Text style={[typography.supporting, { color: c.textSecondary }]}>
            {scope}
          </Text>
        )}
        <Text
          accessibilityLabel={exactTime}
          style={[typography.supporting, { color: c.textSecondary }]}
        >
          {time.short}
        </Text>
        {!canOpen && !unavailable && (
          <Text style={[typography.supporting, { color: c.textMuted }]}>
            No page to open
          </Text>
        )}
      </View>
      {unread && (
        <View
          accessible={false}
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            marginTop: spacing.sm,
            backgroundColor: c.primary,
          }}
        />
      )}
    </View>
  );
  return (
    <View
      style={{
        gap: spacing.xs,
        paddingVertical: spacing.md,
        borderRadius: 0,
        backgroundColor: c.surface,
        borderBottomWidth: 1,
        borderColor: c.border,
      }}
    >
      {canOpen ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open notification: ${unread ? 'Unread. ' : ''}${label}. ${actor ? (actor.isDeleted ? 'Deleted user' : actor.displayName) + '. ' : ''}${item.summary}. ${scope}. ${exactTime}`}
          accessibilityState={{ disabled, busy: opening }}
          disabled={disabled}
          onPress={() => onOpen(item)}
          style={({ pressed }) => ({
            minHeight: 48,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}
      {opening && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: c.textSecondary }}
        >
          Opening notification…
        </Text>
      )}
      {unread && (
        <View style={{ alignSelf: narrow ? 'stretch' : 'flex-end' }}>
          <Button
            label="Mark as read"
            accessibilityLabel={'Mark as read: ' + item.summary}
            variant="link"
            disabled={disabled}
            loading={pending}
            onPress={() => onRead(item)}
          />
        </View>
      )}
    </View>
  );
}
