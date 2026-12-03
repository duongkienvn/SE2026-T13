import type { UseQueryResult } from '@tanstack/react-query';
import type { ApiPaginatedResponse } from '@kanban/shared';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Button,
  Icon,
  LoadingState,
  TextField,
  spacing,
  typography,
  useTheme,
} from '../../../ui';
import { useWorkspaceRetryReady, workspaceErrorMessage } from '../status';
import { maxWorkspacePage } from '../api';
import { BoardGroup } from '../../boards/BoardGroup';

export function useRosterPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  return {
    page,
    setPage,
    search,
    draft,
    setDraft,
    submitSearch() {
      setPage(1);
      setSearch(draft.trim());
    },
  };
}

export function RosterSearch({
  roster,
  online,
}: {
  roster: ReturnType<typeof useRosterPage>;
  online: boolean;
}) {
  return (
    <View style={styles.searchLine}>
      <View style={styles.search}>
        <TextField
          label="Search by display name"
          value={roster.draft}
          editable={online}
          onChangeText={roster.setDraft}
          maxLength={120}
          returnKeyType="search"
          onSubmitEditing={online ? roster.submitSearch : undefined}
          leading={<Icon name="search" />}
        />
      </View>
      <Button
        label="Search"
        variant="icon"
        icon={<Icon name="search" />}
        disabled={!online}
        onPress={roster.submitSearch}
      />
    </View>
  );
}

export function RosterPage<T>({
  roster,
  query,
  itemLabel,
  empty,
  render,
  online,
}: {
  roster: ReturnType<typeof useRosterPage>;
  query: UseQueryResult<ApiPaginatedResponse<T>>;
  itemLabel: string;
  empty: string;
  render: (row: T) => ReactNode;
  online: boolean;
}) {
  const c = useTheme();
  const ready = useWorkspaceRetryReady(query.error, query.errorUpdatedAt);
  const lastPage = query.isSuccess
    ? Math.max(1, query.data.meta.totalPages)
    : roster.page;
  const { page, setPage } = roster;
  useEffect(() => {
    if (page > lastPage) setPage(lastPage);
  }, [lastPage, page, setPage]);
  if (query.isError)
    return (
      <>
        <Text
          accessibilityLiveRegion="polite"
          style={[typography.body, { color: c.text }]}
        >
          {workspaceErrorMessage(query.error)}
        </Text>
        <Button
          label="Retry directory"
          disabled={!online || !ready || query.isFetching}
          onPress={() => void query.refetch()}
        />
      </>
    );
  if (!query.data || page > lastPage)
    return online ? <LoadingState label="Loading directory" /> : null;
  const { meta, data } = query.data;
  return (
    <>
      <Text
        accessibilityLiveRegion="polite"
        style={[typography.supporting, { color: c.textSecondary }]}
      >
        {meta.total} {itemLabel}
        {meta.total === 1 ? '' : 's'}
        {meta.totalPages > 1 && ` · Page ${meta.page} of ${meta.totalPages}`}
      </Text>
      {data.length ? (
        <BoardGroup>{data.map(render)}</BoardGroup>
      ) : (
        <Text style={[typography.supporting, { color: c.textSecondary }]}>
          {empty}
        </Text>
      )}
      <View style={styles.paging}>
        {page > 1 && (
          <Button
            label="Previous page"
            variant="secondary"
            disabled={!online}
            onPress={() => setPage(page - 1)}
          />
        )}
        {page < lastPage && page < maxWorkspacePage && (
          <Button
            label="Next page"
            variant="secondary"
            disabled={!online}
            onPress={() => setPage(page + 1)}
          />
        )}
        <Button
          label="Refresh directory"
          variant="link"
          disabled={!online || query.isFetching}
          onPress={() => void query.refetch()}
        />
      </View>
    </>
  );
}

/** A person row inside the roster group; trailing actions stay siblings. */
export function RosterRow({
  leading,
  children,
  trailing,
}: {
  leading: ReactNode;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <View style={styles.row}>
      {leading}
      <View style={styles.rowText}>{children}</View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  searchLine: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  search: { flex: 1, minWidth: 0 },
  paging: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 56,
  },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
});
