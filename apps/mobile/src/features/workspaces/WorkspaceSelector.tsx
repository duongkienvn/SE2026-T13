import { WorkspaceType, WorkspaceRole } from '@kanban/shared';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BottomSheet,
  Button,
  Icon,
  radius,
  sizes,
  spacing,
  typography,
  useTheme,
} from '../../ui';
import type { WorkspaceSummary } from './decoder';

export function workspaceMetadata(
  workspace: WorkspaceSummary,
  members?: number,
) {
  const type =
    workspace.type === WorkspaceType.PERSONAL
      ? 'Personal Workspace'
      : 'Team Workspace';
  const role = workspace.role === WorkspaceRole.ADMIN ? 'Admin' : 'Member';
  const count =
    members === undefined
      ? ''
      : ` · ${members} ${members === 1 ? 'member' : 'members'}`;
  return `${type} · ${role}${count}`;
}

export function WorkspaceIcon({ type }: { type: WorkspaceSummary['type'] }) {
  const c = useTheme();
  const personal = type === WorkspaceType.PERSONAL;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.icon, { backgroundColor: c.surfaceSoft }]}
    >
      {personal ? (
        <Icon name="account" size={sizes.icon} color={c.primaryPressed} />
      ) : (
        <View style={styles.team}>
          <Icon name="account" size={sizes.icon} color={c.primaryPressed} />
          <View style={styles.teammate}>
            <Icon
              name="account"
              size={sizes.iconSmall}
              color={c.textSecondary}
            />
          </View>
        </View>
      )}
    </View>
  );
}

function WorkspaceRow({
  workspace,
  members,
  onPress,
  trigger = false,
  selected = false,
  expanded = false,
}: {
  workspace: WorkspaceSummary;
  members?: number;
  onPress: () => void;
  trigger?: boolean;
  selected?: boolean;
  expanded?: boolean;
}) {
  const c = useTheme();
  const meta = workspaceMetadata(workspace, members);
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trigger ? 'Switch workspace. Current workspace: ' : 'Select '}${workspace.name}, ${meta}`}
      accessibilityState={trigger ? { expanded } : { selected }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed
            ? c.pressed
            : selected
              ? c.primaryTint
              : c.surface,
          borderColor: focused ? c.focus : trigger ? c.border : 'transparent',
          borderWidth: focused ? 2 : 1,
        },
      ]}
    >
      <WorkspaceIcon type={workspace.type} />
      <View style={styles.info}>
        <Text style={[typography.strong, { color: c.text }]}>
          {workspace.name}
        </Text>
        <Text style={[typography.caption, { color: c.textSecondary }]}>
          {meta}
        </Text>
      </View>
      {trigger ? (
        <Icon name="chevron-down" size={sizes.icon} color={c.textMuted} />
      ) : selected ? (
        <Icon name="check" size={sizes.icon} color={c.primaryPressed} />
      ) : (
        <View style={{ width: sizes.icon }} />
      )}
    </Pressable>
  );
}

export function WorkspaceSelector({
  selected,
  workspaces,
  memberCount,
  open,
  onOpen,
  onDismiss,
  onSelect,
  onCreate,
  aside,
}: {
  /** Independent sibling action (never nested in the trigger press target). */
  aside?: ReactNode;
  selected: WorkspaceSummary;
  workspaces: readonly WorkspaceSummary[];
  memberCount?: number;
  open: boolean;
  onOpen: () => void;
  onDismiss: () => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <>
      <View style={styles.triggerLine}>
        <View style={styles.trigger}>
          <WorkspaceRow
            workspace={selected}
            members={memberCount}
            onPress={onOpen}
            trigger
            expanded={open}
          />
        </View>
        {aside}
      </View>
      {open && (
        <BottomSheet
          visible
          title="Switch workspace"
          showHandle
          respectReducedMotion
          dismissLabel="Dismiss workspace picker"
          onDismiss={onDismiss}
        >
          <View style={styles.options}>
            {workspaces.map((workspace) => (
              <WorkspaceRow
                key={workspace.id}
                workspace={workspace}
                selected={workspace.id === selected.id}
                members={workspace.id === selected.id ? memberCount : undefined}
                onPress={() => onSelect(workspace.id)}
              />
            ))}
          </View>
          <Button
            label="Create new workspace"
            variant="secondary"
            onPress={onCreate}
          />
          <Button label="Close" variant="link" onPress={onDismiss} />
        </BottomSheet>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.touch + spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
  },
  info: { flex: 1, minWidth: 0, gap: spacing.xs },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  team: { width: 28, height: 24, flexDirection: 'row', alignItems: 'flex-end' },
  teammate: { marginLeft: -8 },
  options: { gap: spacing.xs },
  triggerLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  trigger: { flex: 1, minWidth: 0 },
});
