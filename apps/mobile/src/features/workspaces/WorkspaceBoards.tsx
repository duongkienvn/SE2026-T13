import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { SessionIdentity } from '../../infrastructure/api/session-client';
import { useMobileData } from '../../infrastructure/query/DataProvider';
import { queryKeys } from '../../infrastructure/query/keys';
import { deduplicatePages } from '../../infrastructure/query/pagination';
import type { ResourceId } from '../../navigation/routes';
import {
  Button,
  Chip,
  ErrorState,
  Icon,
  ListRow,
  SearchField,
  Skeleton,
  Surface,
  sizes,
  spacing,
  useTheme,
} from '../../ui';
import { BoardArtwork } from '../home/BoardArtwork';
import { BoardStar } from '../boards/BoardStar';
import { BoardEditor } from '../boards/BoardEditor';
import { BoardRowActions } from '../boards/BoardRowActions';
import {
  BoardGroup,
  BoardNote,
  BoardSectionHeading,
} from '../boards/BoardGroup';
import { workspaceBoardOptions } from './queries';
import {
  canRetryWorkspace,
  useWorkspaceOnline,
  useWorkspaceRetryReady,
  workspaceErrorMessage,
} from './status';

export type BoardFilters = {
  search: string;
  submittedSearch: string;
  status: 'active' | 'archived';
  sort: 'updatedAt' | 'createdAt' | 'name' | 'recent';
};
export const defaultBoardFilters: BoardFilters = {
  search: '',
  submittedSearch: '',
  status: 'active',
  sort: 'updatedAt',
};

export function WorkspaceBoards({
  identity,
  workspace,
  active,
  onBoard,
  filters,
  onFiltersChange,
  onCreateBoard,
}: {
  identity: SessionIdentity;
  workspace: ResourceId;
  active: boolean;
  onBoard: (id: ResourceId) => void;
  filters: BoardFilters;
  onFiltersChange: (filters: BoardFilters) => void;
  onCreateBoard?: () => void;
}) {
  const data = useMobileData();
  const c = useTheme();
  const online = useWorkspaceOnline();
  const [editing, setEditing] = useState<ResourceId | null>(null);
  const { search, submittedSearch, status, sort } = filters;
  const change = (next: Partial<BoardFilters>) =>
    onFiltersChange({ ...filters, ...next });
  const options = workspaceBoardOptions(data, identity, workspace, {
    status,
    sort,
    ...(submittedSearch ? { search: submittedSearch } : {}),
  });
  const query = useInfiniteQuery({ ...options, enabled: active });
  const retryReady = useWorkspaceRetryReady(query.error, query.errorUpdatedAt);
  if (!data.resources.readable(queryKeys.workspace(identity, workspace)))
    return null;
  const boards = deduplicatePages(
    query.data?.pages.map((page) => page.data) ?? [],
  );
  const retry = () => {
    if (
      !active ||
      !online ||
      data.queryClient.isFetching({
        queryKey: options.queryKey,
        exact: true,
      }) ||
      !canRetryWorkspace(query.error, query.errorUpdatedAt)
    )
      return;
    if (query.isFetchPreviousPageError)
      void query.fetchPreviousPage({ cancelRefetch: false });
    else if (query.isFetchNextPageError)
      void query.fetchNextPage({ cancelRefetch: false });
    else void query.refetch({ cancelRefetch: false });
  };
  const sorts = [
    ['updatedAt', 'Updated'],
    ['createdAt', 'Created'],
    ['name', 'Name'],
    ['recent', 'Recent'],
  ] as const;
  return (
    <View style={{ gap: spacing.sm }}>
      <BoardSectionHeading
        title="All boards"
        icon="boards"
        action={
          onCreateBoard && (
            <Button
              label="Create board"
              variant="secondary"
              icon={<Icon name="plus" size={sizes.iconSmall} />}
              disabled={!active || !online}
              onPress={onCreateBoard}
            />
          )
        }
      />
      <View style={styles.searchLine}>
        <View style={styles.search}>
          <SearchField
            label="Search boards"
            value={search}
            maxLength={120}
            onChangeText={(search) => change({ search })}
            onSubmitEditing={() => change({ submittedSearch: search.trim() })}
          />
        </View>
        <Button
          label="Apply board search"
          variant="icon"
          icon={<Icon name="search" />}
          onPress={() => change({ submittedSearch: search.trim() })}
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <Chip
          label="Active"
          selected={status === 'active'}
          onPress={() => change({ status: 'active' })}
        />
        <Chip
          label="Archived"
          selected={status === 'archived'}
          onPress={() => change({ status: 'archived' })}
        />
        <View
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[styles.divider, { backgroundColor: c.border }]}
        />
        {sorts.map(([value, label]) => (
          <Chip
            key={value}
            label={label}
            accessibilityLabel={`Sort by ${label.toLowerCase()}`}
            selected={sort === value}
            onPress={() => change({ sort: value })}
          />
        ))}
      </ScrollView>
      {query.hasPreviousPage && (
        <Button
          label="Load previous boards"
          variant="secondary"
          disabled={!active || !online || query.isFetching}
          onPress={() => void query.fetchPreviousPage({ cancelRefetch: false })}
        />
      )}
      {query.isPending && online && !query.isPaused && (
        <BoardGroup>
          {[0, 1, 2].map((index) => (
            <View key={index} style={styles.skeleton}>
              <Skeleton
                height={36}
                label={index === 0 ? 'Loading boards' : 'Loading'}
              />
            </View>
          ))}
        </BoardGroup>
      )}
      {query.data && boards.length === 0 && !query.isError && (
        <BoardNote
          text={
            submittedSearch
              ? 'No boards match your search'
              : status === 'archived'
                ? 'No archived boards'
                : 'No boards in this workspace'
          }
        />
      )}
      <BoardGroup>
        {boards.map((board) => {
          const count = board.memberCount;
          const meta = [
            board.isArchived ? 'Archived · Read only' : '',
            count === null
              ? ''
              : `${count} ${count === 1 ? 'member' : 'members'}`,
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <ListRow
              key={board.id}
              disabled={!active || !online}
              title={board.name}
              subtitle={meta || undefined}
              accessibilityLabel={`Open board ${board.name}${meta ? ', ' + meta : ''}`}
              leading={
                <BoardArtwork
                  preset={board.backgroundPreset}
                  width={36}
                  height={36}
                />
              }
              trailing={
                <View style={styles.trailing}>
                  {board.isStarred === undefined ? null : (
                    <BoardStar
                      identity={identity}
                      id={board.id}
                      name={board.name}
                      starred={board.isStarred}
                      updatedAt={query.dataUpdatedAt}
                      disabled={!active || !online}
                    />
                  )}
                  <BoardRowActions
                    board={board}
                    disabled={!active || !online}
                    current={() =>
                      active &&
                      online &&
                      data.queryClient.getQueryData(options.queryKey) ===
                        query.data
                    }
                    onEdit={() => setEditing(board.id)}
                  />
                </View>
              }
              onPress={() => {
                const current = data.queryClient.getQueryData(options.queryKey);
                if (active && online && query.data && current === query.data)
                  onBoard(board.id);
              }}
            />
          );
        })}
      </BoardGroup>
      {editing && (
        <BoardEditor
          identity={identity}
          id={editing}
          active={active}
          onDismiss={() => setEditing(null)}
        />
      )}
      {query.isError && online && (
        <Surface>
          <ErrorState
            title="Boards unavailable"
            description={workspaceErrorMessage(query.error)}
            action={
              <Button
                label="Retry boards"
                variant="secondary"
                onPress={retry}
                disabled={!active || query.isFetching || !retryReady}
              />
            }
          />
        </Surface>
      )}
      {query.hasNextPage && !query.isError && (
        <Button
          label="Load more boards"
          variant="secondary"
          loading={query.isFetchingNextPage}
          disabled={!online || query.isFetching}
          onPress={() => {
            if (
              active &&
              online &&
              !data.queryClient.isFetching({
                queryKey: options.queryKey,
                exact: true,
              })
            )
              void query.fetchNextPage({ cancelRefetch: false });
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchLine: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  search: { flex: 1, minWidth: 0 },
  filters: { gap: spacing.xs, alignItems: 'center', paddingVertical: 2 },
  divider: { width: 1, height: spacing.xl, marginHorizontal: spacing.xs },
  trailing: { flexDirection: 'row', alignItems: 'center' },
  skeleton: { paddingVertical: spacing.sm },
});
