import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { render, screen } from '#shared/utils/testUtils';
import useVersion from 'hooks/useVersion';
import HomePage from '../HomePage';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(() => false),
}));

vi.mock('hooks/useVersion', () => ({
  default: vi.fn(() => ({ versionId: 'master' })),
}));

vi.mock('components/Layouts/CommonLayout', () => ({
  default: ({ children, isLoading }: { children: React.ReactNode; isLoading: boolean }) => (
    <div data-xpath="common-layout" data-loading={String(isLoading)}>{children}</div>
  ),
}));

vi.mock('../components/Master', () => ({
  default: () => <div data-xpath="master-view" />,
}));

vi.mock('../components/Candidate', () => ({
  default: () => <div data-xpath="candidate-view" />,
}));

const useVersionMock = vi.mocked(useVersion);

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the master view for the master version', () => {
    useVersionMock.mockReturnValue({ versionId: 'master' } as never);
    render(<HomePage />);
    expect(screen.getByTestId('master-view')).toBeInTheDocument();
    expect(screen.queryByTestId('candidate-view')).not.toBeInTheDocument();
  });

  it('renders the candidate view for a non-master version', () => {
    useVersionMock.mockReturnValue({ versionId: '42' } as never);
    render(<HomePage />);
    expect(screen.getByTestId('candidate-view')).toBeInTheDocument();
    expect(screen.queryByTestId('master-view')).not.toBeInTheDocument();
  });

  it('passes the combined loading state to the layout', () => {
    useVersionMock.mockReturnValue({ versionId: 'master' } as never);
    render(<HomePage />);
    expect(screen.getByTestId('common-layout')).toHaveAttribute('data-loading', 'false');
  });
});
