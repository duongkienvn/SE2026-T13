import { TaskGroup, type TaskCardSummary } from '@kanban/shared';
import type { ReactElement } from 'react';
import { Pressable, Text, View, type RefreshControlProps } from 'react-native';
import { Chip, Separator, spacing, typography, useTheme } from '../../ui';
import { Icon } from '../../ui/Icon';
import { VirtualSections } from '../../ui/sections';
import {
  describeCardDate,
  type DatePreferences,
} from '../cards/metadata/dates';
import { taskGroups } from './decoder';

export const groupLabels = {
  ALL: 'All',
  OVERDUE: 'Overdue',
  NEXT_7_DAYS: 'Next 7 days',
  LATER: 'Later',
  NO_DUE_DATE: 'No due date',
} as const;

function TaskRow({
  task,
  preferences,
  disabled,
  opening,
  open,
}: {
  task: TaskCardSummary;
  preferences: DatePreferences;
  disabled: boolean;
  opening?: string;
  open: (task: TaskCardSummary) => void;
}) {
  const c = useTheme();
  const color = groupColor(task.group, c);
  const due = task.dueDate ? describeCardDate(task.dueDate, preferences) : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${task.title}, ${task.workspaceName}, ${task.boardName}, ${groupLabels[task.group]}`}
      accessibilityState={{ disabled, busy: opening === task.id }}
      disabled={disabled}
      onPress={() => open(task)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ flex: 1, minWidth: 0, gap: spacing.xs }}>
        <Text numberOfLines={2} style={[typography.strong, { color: c.text }]}>
          {task.title}
        </Text>
        <Text
          numberOfLines={1}
          style={[typography.caption, { color: c.textSecondary }]}
        >
          {task.workspaceName} · {task.boardName}
        </Text>
        {!!task.labels.length && (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: spacing.xs,
            }}
          >
            {task.labels.map((label) => (
              <Chip
                key={label.id}
                label={label.name}
                compact
                colors={{
                  foreground: c.text,
                  background: c.surfaceSoft,
                  border: label.color,
                }}
              />
            ))}
          </View>
        )}
      </View>
      <Text
        accessibilityLabel={due ? 'Due ' + due.absolute : 'No due date'}
        style={[typography.caption, { color, flexShrink: 0 }]}
      >
        {due ? due.short : '—'}
      </Text>
    </Pressable>
  );
}

function groupColor(group: TaskGroup, c: ReturnType<typeof useTheme>) {
  return group === TaskGroup.OVERDUE
    ? c.danger
    : group === TaskGroup.NEXT_7_DAYS
      ? c.warning
      : c.textSecondary;
}

function CollapsibleHeader({
  group,
  count,
  expanded,
  onToggle,
}: {
  group: TaskGroup;
  count: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const c = useTheme();
  const color = groupColor(group, c);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${groupLabels[group]}, ${count} loaded`}
      accessibilityState={{ expanded }}
      onPress={onToggle}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.sm,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Icon
        name={expanded ? 'chevron-down' : 'chevron-right'}
        size={16}
        color={color}
      />
      <Text style={[typography.section, { color, flex: 1 }]}>
        {groupLabels[group]}
      </Text>
      <Text
        style={[typography.caption, typography.numeric, { color: c.textMuted }]}
      >
        {count}
      </Text>
    </Pressable>
  );
}

export function TaskSections({
  rows,
  preferences,
  disabled,
  opening,
  open,
  header,
  footer,
  refreshControl,
  collapsed,
  onToggleGroup,
}: {
  rows: readonly TaskCardSummary[];
  preferences: DatePreferences;
  disabled: boolean;
  opening?: string;
  open: (task: TaskCardSummary) => void;
  header: ReactElement;
  footer: ReactElement;
  refreshControl?: ReactElement<RefreshControlProps>;
  collapsed: Readonly<Record<string, boolean>>;
  onToggleGroup: (group: string) => void;
}) {
  const sections = taskGroups.flatMap((group) => {
    const tasks = rows.filter((task) => task.group === group);
    if (!tasks.length) return [];
    const expanded = !collapsed[group];
    return [
      {
        key: group,
        data: expanded ? tasks : [],
        header: (
          <CollapsibleHeader
            group={group}
            count={tasks.length}
            expanded={expanded}
            onToggle={() => onToggleGroup(group)}
          />
        ),
        footer: !expanded ? <Separator /> : undefined,
      },
    ];
  });
  return (
    <VirtualSections
      testID="my-tasks-scroll"
      sections={sections}
      keyExtractor={(task) => task.id}
      renderItem={(task) => (
        <TaskRow
          task={task}
          preferences={preferences}
          disabled={disabled}
          opening={opening}
          open={open}
        />
      )}
      header={header}
      footer={footer}
      refreshControl={refreshControl}
      contentContainerStyle={{
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl,
      }}
    />
  );
}
