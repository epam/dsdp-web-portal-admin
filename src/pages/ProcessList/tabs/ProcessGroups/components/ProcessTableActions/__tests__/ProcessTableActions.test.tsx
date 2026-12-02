import React from 'react';
import {
  describe, it, expect, vi, beforeEach, Mock,
} from 'vitest';
import { useDispatch } from 'react-redux';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { groupActionMoveProcessUp, groupActionMoveProcessDown } from 'store/processGroups';
import ProcessTableActions from '../ProcessTableActions';

vi.mock('../ProcessTableActions.styles', () => ({ default: () => ({}) }));

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
}));

vi.mock('../../MoveProcessControl', () => ({
  default: ({ groupName }: { groupName?: string }) => (
    <div data-xpath="move-process-control">{groupName}</div>
  ),
}));

const processes = [
  { id: 'p1', name: 'Process One' },
  { id: 'p2', name: 'Process Two' },
  { id: 'p3', name: 'Process Three' },
];

describe('ProcessTableActions', () => {
  const dispatchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as Mock).mockReturnValue(dispatchMock);
  });

  it('renders nothing in readonly mode', () => {
    render(<ProcessTableActions item={processes[1]} list={processes} readonly />);
    expect(screen.queryByTestId('arrowUpButton')).not.toBeInTheDocument();
    expect(screen.queryByTestId('move-process-control')).not.toBeInTheDocument();
  });

  it('dispatches move up with process id and group name', () => {
    render(<ProcessTableActions item={processes[1]} list={processes} groupName="group-a" />);
    fireEvent.click(screen.getByTestId('arrowUpButton'));
    expect(dispatchMock).toHaveBeenCalledWith(groupActionMoveProcessUp({
      processId: 'p2',
      groupName: 'group-a',
    }));
  });

  it('dispatches move down with process id and group name', () => {
    render(<ProcessTableActions item={processes[1]} list={processes} groupName="group-a" />);
    fireEvent.click(screen.getByTestId('arrowDownButton'));
    expect(dispatchMock).toHaveBeenCalledWith(groupActionMoveProcessDown({
      processId: 'p2',
      groupName: 'group-a',
    }));
  });

  it('disables boundary arrows for first and last items', () => {
    const { unmount } = render(<ProcessTableActions item={processes[0]} list={processes} />);
    expect(screen.getByTestId('arrowUpButton').closest('button')).toBeDisabled();
    unmount();

    render(<ProcessTableActions item={processes[2]} list={processes} />);
    expect(screen.getByTestId('arrowDownButton').closest('button')).toBeDisabled();
  });

  it('renders the move control only when the process is found in the list', () => {
    const { unmount } = render(
      <ProcessTableActions item={processes[0]} list={processes} groupName="group-a" />,
    );
    expect(screen.getByTestId('move-process-control')).toBeInTheDocument();
    unmount();

    render(<ProcessTableActions item={{ id: 'missing' }} list={processes} />);
    expect(screen.queryByTestId('move-process-control')).not.toBeInTheDocument();
  });
});
