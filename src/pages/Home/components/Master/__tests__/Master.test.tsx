import React from 'react';
import {
  describe, it, expect, vi, beforeEach, Mock,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import { getMasterRequest } from 'store/versions';
import Master from '../Master';

vi.mock('../Master.styles', () => ({ default: () => ({}) }));

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('components/CheckListItem/CheckListItem', () => ({
  default: ({ status }: { status: string }) => <div data-xpath="check-list-item">{status}</div>,
}));

vi.mock('#web-components/components/DropdownMenu/DropdownMenu', () => ({
  default: ({ triggerElement, children }: { triggerElement: React.ReactNode; children: React.ReactNode }) => (
    <div data-xpath="dropdown-menu">
      {triggerElement}
      {children}
    </div>
  ),
}));

(global as Record<string, unknown>).ENVIRONMENT_VARIABLES = { supportedLanguages: ['en'] };

describe('Master', () => {
  const dispatchMock = vi.fn();
  let master: Record<string, unknown> | null = null;
  const windowOpenMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    master = null;
    (useDispatch as Mock).mockReturnValue(dispatchMock);
    (useSelector as Mock).mockImplementation(() => master);
    vi.stubGlobal('open', windowOpenMock);
  });

  it('requests master data on mount', () => {
    render(<Master />);
    expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({ type: getMasterRequest.type }));
  });

  it('renders only the title for empty master data', () => {
    render(<Master />);
    expect(screen.getByText('text.masterVersionRegulations')).toBeInTheDocument();
    expect(screen.queryByText('text.lastModifiedDate')).not.toBeInTheDocument();
    expect(screen.queryByTestId('check-list-item')).not.toBeInTheDocument();
  });

  it('renders update date, description and status when present', () => {
    master = {
      latestUpdate: '2024-05-01T10:00:00Z',
      description: 'Initial regulations',
      status: 'SUCCESS',
    };
    render(<Master />);
    expect(screen.getByText('text.lastModifiedDate')).toBeInTheDocument();
    expect(screen.getByText('Initial regulations')).toBeInTheDocument();
    expect(screen.getByTestId('check-list-item')).toHaveTextContent('SUCCESS');
  });

  it('opens the CICD tool with the default url when none is configured', () => {
    render(<Master />);
    fireEvent.click(screen.getByText('actions.openCicdTool'));
    expect(windowOpenMock).toHaveBeenCalledWith(
      expect.stringContaining('/cicd/job/registry-regulations/'),
      '_blank',
    );
  });

  it('opens the configured CICD url when available', () => {
    (global as Record<string, unknown>).ENVIRONMENT_VARIABLES = {
      supportedLanguages: ['en'],
      cicdUrl: 'https://ci.example.com',
    };
    render(<Master />);
    fireEvent.click(screen.getByText('actions.openCicdTool'));
    expect(windowOpenMock).toHaveBeenCalledWith('https://ci.example.com', '_blank');
    (global as Record<string, unknown>).ENVIRONMENT_VARIABLES = { supportedLanguages: ['en'] };
  });
});
