/* global jest, test, expect */
import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { BoardKanban } from '../src/features/boards/BoardKanban';
import { sizes } from '../src/ui';
import { boardId, card, column, preview } from './workspaces/kanban-fixtures';

const item = {
  ...card(1),
  title: 'A card title that wraps onto multiple lines',
};
const labels = ['Planning', 'Mobile', 'Accessibility'].map((name, index) => ({
  id: `label-${index}`,
  boardId,
  name,
  color: '#615CF7',
}));

function kanban(extra = {}) {
  return (
    <BoardKanban
      columns={[column(1)]}
      columnsComplete
      groups={new Map([[column(1).id, [item]]])}
      cardsReady
      cardsComplete
      cardsLoading={false}
      previews={
        new Map([
          [
            item.id,
            { ...preview(item.id), labelIds: labels.map(({ id }) => id) },
          ],
        ])
      }
      labels={labels}
      members={[]}
      scroll={{ x: 0, cards: new Map() }}
      onOpen={jest.fn()}
      {...extra}
    />
  );
}

test('multiple labels and all preview content occupy a separate region from the 48dp card actions', async () => {
  const onOpen = jest.fn();
  const onCardActions = jest.fn();
  await render(kanban({ onOpen, onCardActions }));
  const open = screen.getByRole('button', {
    name: new RegExp(`^${item.title},`),
  });
  const actions = screen.getByRole('button', {
    name: `Card actions for ${item.title}`,
  });

  // The native renderer cannot measure Yoga bounds. Guard the layout contract:
  // a shrinking content region and a non-shrinking action region in normal flow.
  expect(open.parent).toHaveStyle({ flexDirection: 'row' });
  expect(open).toHaveStyle({ flex: 1, minWidth: 0 });
  expect(actions.parent.parent).toBe(open.parent);
  expect(StyleSheet.flatten(actions.parent.props.style)?.position).not.toBe(
    'absolute',
  );
  expect(actions.parent).toHaveStyle({ flexShrink: 0, width: sizes.touch });
  expect(actions).toHaveStyle({ minWidth: 48, minHeight: 48 });
  expect(within(open).queryByRole('button')).toBeNull();
  for (const label of labels) {
    expect(within(open).getByText(label.name)).toBeTruthy();
    expect(open.props.accessibilityLabel).toContain(label.name);
  }
  expect(within(open).getByText(item.title)).toBeTruthy();
  expect(within(open).getByText('1/2')).toBeTruthy();
  expect(within(open).getByText('2 attachments')).toBeTruthy();
  expect(within(open).getByText('3 comments')).toBeTruthy();

  await fireEvent.press(open);
  expect(onOpen).toHaveBeenCalledWith(item);
  expect(onCardActions).not.toHaveBeenCalled();
  await fireEvent.press(actions);
  expect(onCardActions).toHaveBeenCalledWith(item);
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test('disabled card actions stay separate while the card can still open', async () => {
  const onOpen = jest.fn();
  const onCardActions = jest.fn();
  await render(kanban({ onOpen, onCardActions, cardActionsDisabled: true }));
  const actions = screen.getByRole('button', {
    name: `Card actions for ${item.title}`,
  });
  expect(actions).toBeDisabled();
  await fireEvent.press(actions);
  expect(onCardActions).not.toHaveBeenCalled();
  await fireEvent.press(
    screen.getByRole('button', { name: new RegExp(`^${item.title},`) }),
  );
  expect(onOpen).toHaveBeenCalledWith(item);
});

test.each(['read-only', 'archived'])(
  '%s cards have no action target',
  async (mode) => {
    await render(
      kanban({
        onCardActions: mode === 'read-only' ? undefined : jest.fn(),
        groups: new Map([
          [column(1).id, [{ ...item, isArchived: mode === 'archived' }]],
        ]),
      }),
    );
    expect(
      screen.queryByRole('button', { name: /^Card actions for/ }),
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: new RegExp(`^${item.title},`) }),
    ).toBeTruthy();
  },
);
