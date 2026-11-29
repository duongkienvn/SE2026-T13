import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch as NativeSwitch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Icon, type IconName } from './Icon';
import { Button } from './controls';
import {
  elevation,
  radius,
  sizes,
  spacing,
  typography,
  useTheme,
} from './theme';

export function Surface({
  children,
  compact,
  variant = 'card',
}: {
  children: ReactNode;
  compact?: boolean;
  variant?: 'card' | 'flat' | 'group';
}) {
  const c = useTheme();
  return (
    <View
      style={[
        styles.surface,
        elevation.surface,
        variant === 'flat' && {
          borderWidth: 0,
          borderRadius: 0,
          paddingHorizontal: 0,
          paddingVertical: spacing.sm,
          gap: spacing.xs,
        },
        variant === 'group' && { borderWidth: 0 },
        {
          backgroundColor: variant === 'flat' ? c.background : c.surface,
          borderColor: c.border,
        },
        compact && { padding: spacing.md },
      ]}
    >
      {children}
    </View>
  );
}
export function Separator() {
  const c = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border }}
    />
  );
}
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  const [rowWidth, setRowWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const stacked =
    Boolean(trailing) &&
    rowWidth > 0 &&
    rowWidth / Math.max(fontScale, 1) < 250;
  const content = (
    <>
      {leading}
      <View style={{ flex: 1, minWidth: 0, gap: spacing.xs }}>
        <Text style={[typography.strong, { color: c.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[typography.supporting, { color: c.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
    </>
  );
  const style = [styles.row, { opacity: disabled ? 0.55 : 1 }];
  return (
    <View
      onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}
      style={{
        flexDirection: stacked ? 'column' : 'row',
        alignItems: stacked ? 'stretch' : 'center',
        gap: spacing.sm,
      }}
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title)
          }
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onPress}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={({ pressed }) => [
            style,
            {
              flex: stacked ? undefined : 1,
              minWidth: 0,
              borderWidth: 2,
              borderRadius: radius.control,
              borderColor: focused ? c.focus : 'transparent',
              opacity: disabled ? 0.55 : 1,
              backgroundColor: pressed ? c.pressed : 'transparent',
            },
          ]}
        >
          {content}
        </Pressable>
      ) : (
        <View style={[style, { flex: stacked ? undefined : 1, minWidth: 0 }]}>
          {content}
        </View>
      )}
      {trailing && (
        <View style={stacked ? { alignSelf: 'flex-end' } : undefined}>
          {trailing}
        </View>
      )}
    </View>
  );
}
export function StatTile({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  const c = useTheme();
  return (
    <Surface>
      {icon}
      <Text style={[typography.display, typography.numeric, { color: c.text }]}>
        {value}
      </Text>
      <Text style={[typography.body, { color: c.textSecondary }]}>{label}</Text>
    </Surface>
  );
}
export function BoardTile({
  title,
  subtitle,
  artwork,
  trailing,
}: {
  title: string;
  subtitle?: string;
  artwork?: ReactNode;
  trailing?: ReactNode;
}) {
  const c = useTheme();
  return (
    <Surface>
      {artwork}
      <Text style={[typography.strong, { color: c.text }]}>{title}</Text>
      {subtitle && (
        <Text style={[typography.supporting, { color: c.textSecondary }]}>
          {subtitle}
        </Text>
      )}
      {trailing}
    </Surface>
  );
}
export const BoardRow = ListRow;
export const TaskRow = ListRow;
export const NotificationRow = ListRow;
export function CardPreview({
  title,
  children,
  compact,
}: {
  title: string;
  children?: ReactNode;
  compact?: boolean;
}) {
  const c = useTheme();
  return (
    <Surface compact={compact}>
      <Text style={[typography.strong, { color: c.text }]}>{title}</Text>
      {children}
    </Surface>
  );
}
export function Skeleton({
  width = '100%',
  height = 16,
  label = 'Loading',
}: {
  width?: number | `${number}%`;
  height?: number;
  label?: string;
}) {
  const c = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      style={{
        width,
        height,
        borderRadius: radius.small,
        backgroundColor: c.border,
      }}
    />
  );
}
export function LoadingState({ label = 'Loading' }: { label?: string }) {
  const c = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={styles.state}
    >
      <ActivityIndicator color={c.primaryPressed} />
      <Text style={[typography.body, { color: c.textSecondary }]}>{label}</Text>
    </View>
  );
}
export function MessageState({
  title,
  description,
  action,
  icon,
  tone = 'neutral',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: IconName;
  tone?: 'neutral' | 'danger';
}) {
  const c = useTheme();
  return (
    <View style={styles.state} accessibilityLiveRegion="polite">
      {icon && (
        <Icon
          name={icon}
          size={sizes.iconLarge}
          color={tone === 'danger' ? c.danger : c.textMuted}
        />
      )}
      <Text
        accessibilityRole="header"
        style={[typography.section, { color: c.text, textAlign: 'center' }]}
      >
        {title}
      </Text>
      {description && (
        <Text
          style={[
            typography.body,
            { color: c.textSecondary, textAlign: 'center' },
          ]}
        >
          {description}
        </Text>
      )}
      {action}
    </View>
  );
}
export const EmptyState = MessageState;
export function ErrorState(props: Parameters<typeof MessageState>[0]) {
  return <MessageState {...props} icon="alert" tone="danger" />;
}
export function OfflineState(props: Parameters<typeof MessageState>[0]) {
  return <MessageState {...props} icon="offline" />;
}
export function SegmentedControl({
  options,
  value,
  onChange,
  label,
}: {
  options: { label: string; value: string; disabled?: boolean }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const c = useTheme();
  const [focused, setFocused] = useState<string | null>(null);
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}
    >
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityLabel={option.label}
          accessibilityState={{
            checked: value === option.value,
            disabled: option.disabled,
          }}
          disabled={option.disabled}
          onPress={() => onChange(option.value)}
          onFocus={() => setFocused(option.value)}
          onBlur={() => setFocused(null)}
          style={({ pressed }) => ({
            minHeight: sizes.touch,
            paddingHorizontal: spacing.lg,
            justifyContent: 'center',
            borderRadius: radius.control,
            borderWidth: 2,
            borderColor: focused === option.value ? c.focus : 'transparent',
            opacity: option.disabled ? 0.55 : pressed ? 0.75 : 1,
            backgroundColor: pressed
              ? c.pressed
              : value === option.value
                ? c.primaryTint
                : 'transparent',
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            paddingVertical: spacing.sm,
          })}
        >
          {value === option.value && (
            <Icon
              name="check"
              size={sizes.iconSmall}
              color={c.primaryPressed}
            />
          )}
          <Text
            style={[
              typography.label,
              { color: value === option.value ? c.primaryPressed : c.text },
            ]}
          >
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Checkbox({
  label,
  checked,
  onValueChange,
  disabled = false,
  strikeThroughWhenChecked = false,
}: {
  label: string;
  checked: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  strikeThroughWhenChecked?: boolean;
}) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!checked)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.row,
        {
          borderWidth: 2,
          borderRadius: radius.control,
          borderColor: focused ? c.focus : 'transparent',
          opacity: disabled ? 0.55 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <View
        style={{
          width: sizes.iconLarge,
          height: sizes.iconLarge,
          borderWidth: 1,
          borderRadius: radius.small,
          borderColor: checked ? c.primary : c.controlBorder,
          backgroundColor: checked ? c.primary : c.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked && (
          <Icon name="check" size={sizes.iconSmall} color={c.onPrimary} />
        )}
      </View>
      <Text
        style={[
          typography.body,
          { color: c.text, flex: 1 },
          checked &&
            strikeThroughWhenChecked && {
              color: c.textSecondary,
              textDecorationLine: 'line-through',
            },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function ProgressBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const c = useTheme();
  const progress = Number.isFinite(value)
    ? Math.max(0, Math.min(100, value))
    : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: progress }}
      style={{
        height: spacing.sm,
        backgroundColor: c.progressTrack,
        borderRadius: radius.pill,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${progress}%`,
          height: '100%',
          backgroundColor: c.primary,
        }}
      />
    </View>
  );
}
export function PreferenceSwitch({
  label,
  description,
  accessibilityLabel = label,
  accessibilityHint = description,
  icon,
  value,
  onValueChange,
  disabled,
}: {
  label: string;
  description?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  icon?: ReactNode;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const c = useTheme();
  return (
    <View style={styles.row}>
      {icon}
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text style={[typography.body, { color: c.text }]}>{label}</Text>
        {description && (
          <Text style={[typography.supporting, { color: c.textSecondary }]}>
            {description}
          </Text>
        )}
      </View>
      <NativeSwitch
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ checked: value, disabled: !!disabled }}
        style={{ minHeight: sizes.touch, minWidth: sizes.touch }}
        value={value}
        onValueChange={(nextValue) => {
          if (!disabled) onValueChange(nextValue);
        }}
        disabled={disabled}
        trackColor={{ false: c.controlBorder, true: c.primary }}
      />
    </View>
  );
}
export function FormFooter({
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  loading,
  disabled,
}: {
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Button
        label={primaryLabel}
        onPress={onPrimary}
        loading={loading}
        disabled={disabled}
      />
      {secondaryLabel && onSecondary && (
        <Button
          variant="secondary"
          label={secondaryLabel}
          onPress={onSecondary}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  surface: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    minHeight: sizes.touch,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  state: { padding: spacing.lg, gap: spacing.md, alignItems: 'center' },
});
