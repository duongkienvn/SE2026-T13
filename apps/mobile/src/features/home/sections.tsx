import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  TaskGroup,
  type HomeBoardSummary,
  type HomeDashboard,
  type TaskCardSummary,
} from '@kanban/shared';
import {
  Button,
  Icon,
  Separator,
  density,
  elevation,
  radius,
  sizes,
  spacing,
  typography,
  useTheme,
  type IconName,
} from '../../ui';
import { BoardArtwork } from './BoardArtwork';
import { dueLabel, formatHomeDate } from './presentation';
import type { DatePreferences } from '../cards/metadata/dates';

function HomePressable({
  style,
  ...props
}: Omit<PressableProps, 'style'> & {
  style: (state: {
    pressed: boolean;
    focused: boolean;
  }) => StyleProp<ViewStyle>;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      {...props}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => style({ pressed, focused })}
    />
  );
}

export function HomeHeading({
  title,
  icon,
  action,
  onPress,
}: {
  title: string;
  icon?: IconName;
  action?: string;
  onPress?: () => void;
}) {
  const c = useTheme();
  return (
    <View style={styles.heading}>
      {icon && <Icon name={icon} size={sizes.iconSmall} color={c.textMuted} />}
      <Text
        accessibilityRole="header"
        style={[typography.section, { color: c.text, flex: 1 }]}
      >
        {title}
      </Text>
      {action && onPress && (
        <Button label={action} variant="link" onPress={onPress} />
      )}
    </View>
  );
}

function Chevron() {
  const c = useTheme();
  return (
    <Icon name="chevron-right" size={sizes.iconSmall} color={c.textMuted} />
  );
}

/** Two genuine server totals; each opens My Tasks. */
export function SummaryTiles({
  summary,
  openTasks,
}: {
  summary?: HomeDashboard['summary'];
  openTasks?: () => void;
}) {
  const c = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const stacked =
    Math.min(width - 2 * density.gutter, sizes.contentMax) /
      Math.max(1, fontScale) <
    300;
  return (
    <View style={[styles.tiles, stacked && { flexDirection: 'column' }]}>
      {(['My tasks', 'Due soon'] as const).map((label) => {
        const due = label === 'Due soon';
        const value = due
          ? summary?.dueNext7DaysCount
          : summary?.assignedActiveCount;
        const content = (
          <>
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[
                styles.tileSymbol,
                { backgroundColor: due ? c.surfaceSoft : c.primaryTint },
              ]}
            >
              <Icon
                name={due ? 'clock' : 'tasks'}
                size={sizes.icon}
                color={due ? c.warning : c.primaryPressed}
              />
            </View>
            <View style={styles.tileText}>
              {value === undefined ? (
                <Placeholder width="40%" height={24} />
              ) : (
                <Text
                  style={[
                    typography.title,
                    typography.numeric,
                    { color: c.text },
                  ]}
                >
                  {value}
                </Text>
              )}
              <Text style={[typography.supporting, { color: c.textSecondary }]}>
                {label}
              </Text>
            </View>
            {value !== undefined && <Chevron />}
          </>
        );
        const frame = [
          styles.tile,
          elevation.surface,
          { backgroundColor: c.surface, borderColor: c.border },
        ];
        return value === undefined ? (
          <View key={label} style={frame}>
            {content}
          </View>
        ) : (
          <HomePressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${value}. Open My Tasks`}
            onPress={openTasks}
            style={({ pressed, focused }) => [
              frame,
              pressed && { backgroundColor: c.pressed },
              focused && { borderColor: c.focus, borderWidth: 2 },
            ]}
          >
            {content}
          </HomePressable>
        );
      })}
    </View>
  );
}

function PreviewRow({
  label,
  title,
  aside,
  metadata,
  leading,
  onPress,
}: {
  label: string;
  title: string;
  aside?: ReactNode;
  metadata?: ReactNode;
  leading: ReactNode;
  onPress: () => void;
}) {
  const c = useTheme();
  return (
    <HomePressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed, focused }) => [
        styles.row,
        {
          borderColor: focused ? c.focus : 'transparent',
          backgroundColor: pressed ? c.pressed : 'transparent',
        },
      ]}
    >
      {leading}
      <View style={styles.rowContent}>
        <View style={styles.rowTitle}>
          <Text
            numberOfLines={2}
            style={[typography.body, styles.rowTitleText, { color: c.text }]}
          >
            {title}
          </Text>
          {aside}
        </View>
        {metadata}
      </View>
      <Chevron />
    </HomePressable>
  );
}

function PreviewMeta({ children }: { children: ReactNode }) {
  const c = useTheme();
  return (
    <Text
      numberOfLines={2}
      style={[typography.caption, { color: c.textSecondary }]}
    >
      {children}
    </Text>
  );
}

export function UpNext({
  tasks,
  now,
  preferences,
  openCard,
}: {
  tasks: TaskCardSummary[];
  now: Date;
  preferences: DatePreferences;
  openCard: (task: TaskCardSummary) => void;
}) {
  const c = useTheme();
  if (!tasks.length) return <Empty text="No assigned tasks with due dates." />;
  return (
    <View>
      {tasks.map((task, index) => {
        const due = dueLabel(task, now, preferences);
        const labelNames = task.labels.map((label) => label.name);
        const dueColor =
          task.group === TaskGroup.OVERDUE
            ? c.danger
            : task.group === TaskGroup.NEXT_7_DAYS
              ? c.info
              : c.textSecondary;
        return (
          <View key={task.id}>
            {index > 0 && <Separator />}
            <PreviewRow
              label={`Open ${task.title}, ${task.boardName}, ${task.workspaceName}, ${due}${labelNames.length ? ', Labels: ' + labelNames.join(', ') : ''}`}
              title={task.title}
              leading={
                <View style={styles.rowIcon}>
                  <Icon
                    name="document"
                    size={sizes.iconSmall}
                    color={c.textMuted}
                  />
                </View>
              }
              aside={
                <Text
                  style={[typography.caption, styles.due, { color: dueColor }]}
                >
                  {due}
                </Text>
              }
              metadata={
                <>
                  <PreviewMeta>
                    {task.boardName} · {task.workspaceName}
                  </PreviewMeta>
                  {labelNames.length > 0 && (
                    <PreviewMeta>{labelNames.join(' · ')}</PreviewMeta>
                  )}
                </>
              }
              onPress={() => openCard(task)}
            />
          </View>
        );
      })}
    </View>
  );
}

export function BoardCollection({
  kind,
  boards,
  preferences,
  openBoard,
}: {
  kind: 'starred' | 'recent';
  boards: HomeBoardSummary[];
  preferences: DatePreferences;
  openBoard: (board: HomeBoardSummary) => void;
}) {
  const c = useTheme();
  const starred = kind === 'starred';
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={styles.subheading}>
        <Icon
          name={starred ? 'star' : 'clock'}
          size={sizes.iconSmall}
          color={c.textMuted}
        />
        <Text
          accessibilityRole="header"
          style={[typography.label, { color: c.textSecondary }]}
        >
          {starred ? 'Starred' : 'Recent'}
        </Text>
      </View>
      {!boards.length ? (
        <Empty
          text={
            starred ? 'No starred boards yet.' : 'No recently viewed boards.'
          }
        />
      ) : (
        <Panel>
          {boards.map((board, index) => {
            const viewed =
              !starred && board.lastViewedAt
                ? `Viewed ${formatHomeDate(new Date(board.lastViewedAt), preferences)}`
                : '';
            const metadata = [board.isStarred && 'Starred', viewed]
              .filter(Boolean)
              .join(' · ');
            return (
              <View key={board.id}>
                {index > 0 && <Separator />}
                <PreviewRow
                  label={`Open board ${board.name}${metadata ? ', ' + metadata : ''}`}
                  title={board.name}
                  leading={
                    <BoardArtwork
                      preset={board.backgroundPreset}
                      width={36}
                      height={36}
                    />
                  }
                  metadata={
                    metadata ? <PreviewMeta>{metadata}</PreviewMeta> : undefined
                  }
                  onPress={() => openBoard(board)}
                />
              </View>
            );
          })}
        </Panel>
      )}
    </View>
  );
}

/** Board previews are purposeful work surfaces; task rows stay continuous. */
function Panel({ children }: { children: ReactNode }) {
  const c = useTheme();
  return (
    <View
      style={[
        styles.panel,
        elevation.surface,
        { backgroundColor: c.surface, borderColor: c.border },
      ]}
    >
      {children}
    </View>
  );
}

function Empty({ text }: { text: string }) {
  const c = useTheme();
  return (
    <Text
      style={[styles.empty, typography.supporting, { color: c.textSecondary }]}
    >
      {text}
    </Text>
  );
}

function Placeholder({
  width,
  height,
}: {
  width: `${number}%`;
  height: number;
}) {
  const c = useTheme();
  return (
    <View
      style={{
        width,
        height,
        borderRadius: radius.small,
        backgroundColor: c.progressTrack,
      }}
    />
  );
}

function SkeletonRows({ count }: { count: number }) {
  return (
    <View>
      {Array.from({ length: count }, (_, i) => (
        <View key={i}>
          {i > 0 && <Separator />}
          <View style={styles.row}>
            <View style={{ width: 36 }}>
              <Placeholder width="100%" height={28} />
            </View>
            <View style={styles.rowContent}>
              <Placeholder width="70%" height={14} />
              <Placeholder width="46%" height={12} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

export function HomeSkeleton() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading Home"
      style={styles.skeleton}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={styles.skeleton}
      >
        <SummaryTiles />
        <View>
          <HomeHeading title="Up next" icon="tasks" />
          <SkeletonRows count={3} />
        </View>
        <View>
          <HomeHeading title="Your boards" icon="boards" />
          <SkeletonRows count={2} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    minWidth: 0,
    minHeight: density.row,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  tileText: { flex: 1, minWidth: 0 },
  tileSymbol: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touch,
    gap: spacing.sm,
  },
  subheading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  panel: { borderRadius: radius.card, borderWidth: 1, overflow: 'hidden' },
  row: {
    minHeight: sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 2,
    borderRadius: radius.control,
    gap: spacing.md,
  },
  rowIcon: { alignSelf: 'flex-start', paddingTop: 3 },
  rowContent: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: spacing.sm,
  },
  rowTitleText: { flexGrow: 1, flexShrink: 1, flexBasis: 140 },
  due: { flexShrink: 0, maxWidth: '100%' },
  empty: { paddingVertical: spacing.sm },
  skeleton: { gap: spacing.lg },
});
