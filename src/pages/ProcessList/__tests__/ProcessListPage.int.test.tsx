import React from 'react';
import {
  describe, it, expect, vi, afterEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getProcessListRequest } from 'store/process';
import { portalRender, screen } from '#shared/utils/testUtils';

import ProcessListPage from '../ProcessListPage';

const mockState = getCommonReduxMockState({
  process: {
    list: [
      {
        name: '',
        title: '',
        created: '2022-11-09',
        updated: '2022-11-09',
      },
      {
        name: '',
        title: '',
        created: '2022-11-09',
        updated: '2022-11-08',
      },
    ],
  },
});

describe('ProcessListPage', () => {
  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();
      portalRender(<ProcessListPage />, { preloadedState: mockState, dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: getProcessListRequest.type,
      }));
    });
  });

  describe('groups tab by region', () => {
    const originalEnvironmentVariables = global.ENVIRONMENT_VARIABLES;

    afterEach(() => {
      global.ENVIRONMENT_VARIABLES = originalEnvironmentVariables;
    });

    it('should not render groups tab for az region', () => {
      global.ENVIRONMENT_VARIABLES = { ...originalEnvironmentVariables, region: 'az' };
      portalRender(<ProcessListPage />, { preloadedState: mockState });

      expect(screen.getByText(/tabs\.all/)).toBeInTheDocument();
      expect(screen.queryByText(/tabs\.groups/)).not.toBeInTheDocument();
    });

    it('should render groups tab for global region', () => {
      global.ENVIRONMENT_VARIABLES = { ...originalEnvironmentVariables, region: 'global' };
      portalRender(<ProcessListPage />, { preloadedState: mockState });

      expect(screen.getByText(/tabs\.groups/)).toBeInTheDocument();
    });
  });
});
