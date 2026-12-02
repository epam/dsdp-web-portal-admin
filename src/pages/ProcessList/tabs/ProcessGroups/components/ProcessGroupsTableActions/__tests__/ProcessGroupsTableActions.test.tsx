import React from 'react';
import {
  describe, it, expect, vi, beforeEach, Mock,
} from 'vitest';
import { useDispatch } from 'react-redux';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import {
  groupActionMoveGroupUp,
  groupActionMoveGroupDown,
  groupActionDeleteGroup,
  groupActionEditGroup,
} from 'store/processGroups';
import ProcessGroupsTableActions from '../ProcessGroupsTableActions';

vi.mock('../ProcessGroupsTableActions.styles', () => ({ default: () => ({}) }));

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { t: (key: string) => key },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('../../EditGroupNameModal', () => ({
  default: ({ isOpen, onSubmit, groupFieldValue }: {
    isOpen: boolean; onSubmit: (name: string) => void; groupFieldValue: string;
  }) => (isOpen ? (
    <div data-xpath="edit-group-modal">
      <span>{groupFieldValue}</span>
      <button type="button" onClick={() => onSubmit('renamed-group')}>SubmitRename</button>
    </div>
  ) : null),
}));

vi.mock('#web-components/components/ConfirmModal', () => ({
  default: ({ isOpen, onSubmit, confirmationText }: {
    isOpen: boolean; onSubmit: () => void; confirmationText: string;
  }) => (isOpen ? (
    <div data-xpath="confirm-modal">
      <span>{confirmationText}</span>
      <button type="button" onClick={onSubmit}>ConfirmDelete</button>
    </div>
  ) : null),
}));

const groups = [
  { name: 'group-a', processDefinitions: [] },
  { name: 'group-b', processDefinitions: [] },
  { name: 'group-c', processDefinitions: [] },
];

describe('ProcessGroupsTableActions', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as Mock).mockReturnValue(dispatchMock);
  });

  it('renders nothing actionable in readonly mode', () => {
    render(<ProcessGroupsTableActions item={groups[1]} list={groups} readonly />);
    expect(screen.queryByTestId('arrowUpButton')).not.toBeInTheDocument();
    expect(screen.queryByTestId('arrowDownButton')).not.toBeInTheDocument();
  });

  it('dispatches move up for a middle group', () => {
    render(<ProcessGroupsTableActions item={groups[1]} list={groups} />);
    fireEvent.click(screen.getByTestId('arrowUpButton'));
    expect(dispatchMock).toHaveBeenCalledWith(groupActionMoveGroupUp('group-b'));
  });

  it('dispatches move down for a middle group', () => {
    render(<ProcessGroupsTableActions item={groups[1]} list={groups} />);
    fireEvent.click(screen.getByTestId('arrowDownButton'));
    expect(dispatchMock).toHaveBeenCalledWith(groupActionMoveGroupDown('group-b'));
  });

  it('disables the up arrow for the first group and down arrow for the last', () => {
    const { unmount } = render(<ProcessGroupsTableActions item={groups[0]} list={groups} />);
    expect(screen.getByTestId('arrowUpButton').closest('button')).toBeDisabled();
    expect(screen.getByTestId('arrowDownButton').closest('button')).toBeEnabled();
    unmount();

    render(<ProcessGroupsTableActions item={groups[2]} list={groups} />);
    expect(screen.getByTestId('arrowUpButton').closest('button')).toBeEnabled();
    expect(screen.getByTestId('arrowDownButton').closest('button')).toBeDisabled();
  });

  it('opens the rename modal from the menu and dispatches the rename action', async () => {
    render(<ProcessGroupsTableActions item={groups[1]} list={groups} />);
    fireEvent.click(screen.getByTestId('menuButton'));
    fireEvent.click(await screen.findByTestId('menuRename'));

    expect(screen.getByTestId('edit-group-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByText('SubmitRename'));
    expect(dispatchMock).toHaveBeenCalledWith(groupActionEditGroup({
      name: 'group-b',
      newName: 'renamed-group',
    }));
  });

  it('opens the delete confirmation from the menu and dispatches the delete action', async () => {
    render(<ProcessGroupsTableActions item={groups[1]} list={groups} />);
    fireEvent.click(screen.getByTestId('menuButton'));
    fireEvent.click(await screen.findByTestId('menuDelete'));

    expect(screen.getByTestId('confirm-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByText('ConfirmDelete'));
    expect(dispatchMock).toHaveBeenCalledWith(groupActionDeleteGroup('group-b'));
  });
});
