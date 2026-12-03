import { Children, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Icon,
  Separator,
  radius,
  sizes,
  spacing,
  typography,
  useTheme,
  type IconName,
} from '../../ui';

/** One purposeful Board-preview surface with quiet separators between rows. */
export function BoardGroup({ children }: { children: ReactNode }) {
  const c = useTheme();
  const rows = Children.toArray(children).filter(Boolean);
  if (!rows.length) return null;
  return (
    <View
      style={[
        styles.group,
        { backgroundColor: c.surface, borderColor: c.border },
      ]}
    >
      {rows.map((row, index) => (
        <View key={index} style={styles.row}>
          {index > 0 && <Separator />}
          {row}
        </View>
      ))}
    </View>
  );
}

export function BoardSectionHeading({
  title,
  icon,
  action,
}: {
  title: string;
  icon?: IconName;
  action?: ReactNode;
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
      {action}
    </View>
  );
}

/** A quiet one-line empty/no-result note instead of a framed container. */
export function BoardNote({ text }: { text: string }) {
  const c = useTheme();
  return (
    <Text style={[typography.supporting, { color: c.textSecondary }]}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  group: {
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  row: { paddingHorizontal: spacing.sm },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: sizes.touch,
  },
});
