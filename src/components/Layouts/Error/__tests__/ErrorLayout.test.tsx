import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useNavigate } from 'react-router';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import type { ErrorInfo } from '#shared/types/common';
import ErrorLayout from '../ErrorLayout';

vi.mock('../ErrorLayout.styles', () => ({ default: () => ({}) }));

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return { ...actual, useNavigate: vi.fn() };
});

vi.mock('hooks/useVersion', () => ({
  default: () => ({ versionId: 'master' }),
}));

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(() => ({ authenticated: true })),
}));

vi.mock('components/LogoImage', () => ({
  default: () => <div data-xpath="logo-image" />,
}));

vi.mock('#web-components/components/Layouts/Standard', () => ({
  default: ({ children, sidebar, topbar }: {
    children: React.ReactNode; sidebar: { logo: React.ReactNode }; topbar: React.ReactNode;
  }) => (
    <div data-xpath="standard-layout">
      <div data-xpath="sidebar">{sidebar.logo}</div>
      <div data-xpath="topbar">{topbar}</div>
      {children}
    </div>
  ),
}));

vi.mock('#web-components/components/LanguageSwitcher', () => ({
  default: ({ language, onChange }: { language: string; onChange: (lang: string) => void }) => (
    <button type="button" data-xpath="language-switcher" onClick={() => onChange('az')}>{language}</button>
  ),
}));

const changeLanguageMock = vi.fn();

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      t: (key: string) => key,
      language: 'en',
      changeLanguage: changeLanguageMock,
      options: { nsSeparator: '~' },
    },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

const useNavigateMock = vi.mocked(useNavigate);

(global as Record<string, unknown>).REGISTRY_SETTINGS = {};
(global as Record<string, unknown>).ENVIRONMENT_VARIABLES = { supportedLanguages: ['en', 'az'] };

const baseError = { message: '' } as ErrorInfo;

describe('ErrorLayout', () => {
  const navigateMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNavigateMock.mockReturnValue(navigateMock);
  });

  it('renders default translation texts for a bare error', () => {
    render(<ErrorLayout error={baseError} />);
    expect(screen.getByText('text.errorTitle')).toBeInTheDocument();
    expect(screen.getByText('text.smthWentWrong')).toBeInTheDocument();
    expect(screen.getByText('text.reloadPageAndContactAdministrator')).toBeInTheDocument();
    expect(screen.getByText('text.backToHome')).toBeInTheDocument();
  });

  it('renders error-specific texts when provided', () => {
    const error = {
      message: 'Boom',
      componentProps: {
        title: 'Custom title',
        description: 'Custom description',
        backLinkTitle: 'Go back',
      },
    } as unknown as ErrorInfo;
    render(<ErrorLayout error={error} />);
    expect(screen.getByText('Custom title')).toBeInTheDocument();
    expect(screen.getByText('Boom')).toBeInTheDocument();
    expect(screen.getByText('Custom description')).toBeInTheDocument();
    expect(screen.getByText('Go back')).toBeInTheDocument();
  });

  it('replaces the error with rate limit props for http status 429', () => {
    const error = { message: 'original', httpStatus: 429 } as unknown as ErrorInfo;
    render(<ErrorLayout error={error} />);
    expect(screen.queryByText('original')).not.toBeInTheDocument();
  });

  it('navigates home when the back button is clicked', () => {
    render(<ErrorLayout error={baseError} />);
    fireEvent.click(screen.getByText('text.backToHome'));
    expect(navigateMock).toHaveBeenCalled();
  });

  it('changes language via the language switcher', () => {
    render(<ErrorLayout error={baseError} />);
    fireEvent.click(screen.getByTestId('language-switcher'));
    expect(changeLanguageMock).toHaveBeenCalledWith('az');
  });
});
