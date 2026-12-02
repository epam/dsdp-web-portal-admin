/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import {
  describe, it, expect, vi, beforeEach, Mock,
} from 'vitest';
import { useDispatch, useSelector } from 'react-redux';
import { dismissNotification } from 'reapop';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import useAuthentication from 'hooks/useAuthentication';
import { getMasterSupportEmailRequest, selectMasterSupportEmail } from 'store/settings';
import Notifications from '../Notifications';

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
  };
});

vi.mock('reapop', () => ({
  default: ({ notifications, components }: { notifications: any[]; components: Record<string, any> }) => (
    <div data-xpath="notifications-system">
      {notifications.map((n) => (
        <div key={n.id}>
          {components.Notification({ notification: n })}
        </div>
      ))}
    </div>
  ),
  dismissNotification: vi.fn((id) => ({ type: 'DISMISS', id })),
  setUpNotifications: vi.fn(),
  POSITIONS: { bottomCenter: 'bottomCenter', topRight: 'topRight' },
}));

vi.mock('#web-components/components/FlashMessage', () => ({
  default: ({
    title, message, onClose, hasButton, buttonHandler,
  }: any) => (
    <div data-xpath="flash-message">
      <span>{title}</span>
      <span>{message}</span>
      <button type="button" onClick={onClose}>Close</button>
      {hasButton && <button type="button" onClick={buttonHandler}>Help</button>}
    </div>
  ),
  ViewType: { notification: 'notification' },
  theme: vi.fn(),
}));

vi.mock('#web-components/components/Modal', () => ({
  default: ({
    children, isOpen, title, onOpenChange,
  }: any) => (isOpen ? (
    <div data-xpath="modal">
      <h2>{title}</h2>
      {children}
      <button type="button" onClick={() => onOpenChange(false)}>CloseModal</button>
    </div>
  ) : null),
}));

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(() => ({ authenticated: false })),
}));

vi.mock('store/settings', () => ({
  selectMasterSupportEmail: vi.fn(() => ''),
  getMasterSupportEmailRequest: vi.fn(() => ({ type: 'settings/getMasterSupportEmailRequest' })),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (s: string) => s, i18n: { t: (s: string) => s } }),
}));

const useAuthenticationMock = vi.mocked(useAuthentication);
const selectMasterSupportEmailMock = vi.mocked(selectMasterSupportEmail);

const errorNotification = {
  id: 'n1', title: 'Error happened', message: 'Something broke', status: 'error', traceId: 'trace-42',
};
const infoNotification = {
  id: 'n2', title: 'FYI', message: 'All good', status: 'info',
};

describe('Notifications (portal-admin)', () => {
  const dispatchMock = vi.fn();
  let notifications: any[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
    notifications = [];
    (useDispatch as Mock).mockReturnValue(dispatchMock);
    (useSelector as Mock).mockImplementation((selector: any) => {
      if (selector === selectMasterSupportEmailMock) {
        return selectMasterSupportEmailMock({} as any);
      }
      return notifications;
    });
    useAuthenticationMock.mockReturnValue({ authenticated: false } as any);
  });

  it('renders notifications through FlashMessage', () => {
    notifications = [infoNotification];
    render(<Notifications />);
    expect(screen.getByText('FYI')).toBeInTheDocument();
    expect(screen.getByText('All good')).toBeInTheDocument();
    expect(screen.queryByText('Help')).not.toBeInTheDocument();
  });

  it('dismisses a notification on close click', () => {
    notifications = [infoNotification];
    render(<Notifications />);
    fireEvent.click(screen.getByText('Close'));
    expect(dismissNotification).toHaveBeenCalledWith('n2');
    expect(dispatchMock).toHaveBeenCalledWith({ type: 'DISMISS', id: 'n2' });
  });

  it('shows the help button only for error notifications and opens the modal', () => {
    notifications = [errorNotification];
    render(<Notifications />);

    fireEvent.click(screen.getByText('Help'));

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Trace ID: trace-42')).toBeInTheDocument();
    // opening the modal also dismisses the source notification
    expect(dismissNotification).toHaveBeenCalledWith('n1');
  });

  it('falls back to empty-trace text when the notification has no trace id', () => {
    notifications = [{ ...errorNotification, traceId: undefined }];
    render(<Notifications />);
    fireEvent.click(screen.getByText('Help'));
    expect(screen.getByText('errorModal.text.emptyTraceId')).toBeInTheDocument();
  });

  it('shows the support email fallback when none is configured', () => {
    notifications = [errorNotification];
    render(<Notifications />);
    fireEvent.click(screen.getByText('Help'));
    expect(screen.getByText('errorModal.text.emptySupportEmail')).toBeInTheDocument();
  });

  it('shows the configured master support email', () => {
    selectMasterSupportEmailMock.mockReturnValue('admin@example.com');
    notifications = [errorNotification];
    render(<Notifications />);
    fireEvent.click(screen.getByText('Help'));
    expect(screen.getByText('admin@example.com')).toBeInTheDocument();
  });

  it('closes the modal via onOpenChange', () => {
    notifications = [errorNotification];
    render(<Notifications />);
    fireEvent.click(screen.getByText('Help'));
    fireEvent.click(screen.getByText('CloseModal'));
    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('requests the master support email when authenticated', () => {
    useAuthenticationMock.mockReturnValue({ authenticated: true } as any);
    render(<Notifications />);
    expect(getMasterSupportEmailRequest).toHaveBeenCalled();
    expect(dispatchMock).toHaveBeenCalledWith({ type: 'settings/getMasterSupportEmailRequest' });
  });

  it('does not request the support email when not authenticated', () => {
    render(<Notifications />);
    expect(getMasterSupportEmailRequest).not.toHaveBeenCalled();
  });
});
