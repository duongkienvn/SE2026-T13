import type {
  GlobalSearchItem,
  GlobalSearchResults,
  GlobalSearchType,
} from '@kanban/shared';
import type { ReactElement } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, spacing, typography, useTheme } from '../../ui';
import { Icon } from '../../ui/Icon';
import { VirtualSections } from '../../ui/sections';
import { searchGroups, type SearchGroupName } from './input';
import { searchCollection } from './queries';

export const searchLabels = {
  all: 'All',
  workspaces: 'Workspaces',
  boards: 'Boards',
  cards: 'Cards',
} as const;

function SearchRow({
  row,
  disabled,
  opening,
  open,
}: {
  row: GlobalSearchItem;
  disabled: boolean;
  opening?: string;
  open: (item: GlobalSearchItem) => void;
}) {
  const c = useTheme();
  const context =
    row.type === 'workspace'
      ? ''
      : row.type === 'card'
        ? [row.workspaceName, row.boardName].filter(Boolean).join(' · ')
        : (row.workspaceName ?? '');
  const key = row.type + ':' + row.id;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${row.title}${context ? ', ' + context : ''}`}
      accessibilityHint={
        row.subtitle && row.subtitle !== context ? row.subtitle : undefined
      }
      accessibilityState={{ disabled, busy: opening === key }}
      disabled={disabled}
      onPress={() => open(row)}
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
          {row.title}
        </Text>
        {!!context && (
          <Text
            numberOfLines={1}
            style={[typography.caption, { color: c.textSecondary }]}
          >
            {context}
          </Text>
        )}
        {!!row.subtitle && row.subtitle !== context && (
          <Text
            numberOfLines={1}
            style={[typography.caption, { color: c.textSecondary }]}
          >
            {row.subtitle}
          </Text>
        )}
      </View>
      <Icon name="chevron-right" size={16} color={c.textMuted} />
    </Pressable>
  );
}

/**
 * Search groups in a virtualized list (P01). Specific-type pages append, so
 * only rows near the viewport stay mounted; server order and totals are kept.
 */
export function SearchSections({
  pages,
  type,
  disabled,
  opening,
  open,
  viewAll,
  header,
  footer,
}: {
  pages: readonly GlobalSearchResults[];
  type: GlobalSearchType;
  disabled: boolean;
  opening?: string;
  open: (item: GlobalSearchItem) => void;
  viewAll: (type: SearchGroupName) => void;
  header: ReactElement;
  footer: ReactElement;
}) {
  const c = useTheme();
  const sections = searchGroups
    .filter((group) => type === 'all' || group === type)
    .flatMap((group) => {
      const latest = pages.at(-1)?.groups[group];
      if (!latest?.total) return [];
      return [
        {
          key: group,
          data: searchCollection(pages, group),
          header: (
            <Text
              accessibilityRole="header"
              style={[
                typography.section,
                { color: c.textSecondary, paddingVertical: spacing.sm },
              ]}
            >
              {searchLabels[group]} · {latest.total}
            </Text>
          ),
          footer:
            type === 'all' && latest.hasMore ? (
              <Button
                label={'View all ' + searchLabels[group]}
                variant="secondary"
                disabled={disabled}
                onPress={() => viewAll(group)}
              />
            ) : undefined,
        },
      ];
    });
  return (
    <VirtualSections
      testID="search-scroll"
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="on-drag"
      sections={sections}
      keyExtractor={(row) => row.type + ':' + row.id}
      renderItem={(row) => (
        <SearchRow
          row={row}
          disabled={disabled}
          opening={opening}
          open={open}
        />
      )}
      header={header}
      footer={footer}
      contentContainerStyle={{
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xl,
      }}
    />
  );
}
