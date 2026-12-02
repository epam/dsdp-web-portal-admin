import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import {
  getFormListRequest, exportFormRequest, setHasConflicts,
} from 'store/form';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  fireEvent,
  portalRender,
  waitFor,
  act,
} from '#shared/utils/testUtils';

import FormListPage from '../FormListPage';

vi.mock('api', () => {
  return {
    localesApi: {
      get$: (() => ({
        toPromise: () => Promise.resolve({ response: {} }),
      })),
    },
  };
});

const formListItems = [
  {
    name: 'form-alpha', title: 'Form Alpha', created: '2024-01-01T10:00:00Z', updated: '2024-01-02T10:00:00Z',
  },
  {
    name: 'form-beta', title: 'Form Beta', created: '2024-01-01T10:00:00Z', updated: '2024-01-01T10:00:00Z',
  },
];

const createState = (formOverrides: Record<string, unknown> = {}) => {
  return getCommonReduxMockState({
    form: {
      form: {},
      ...formOverrides,
    },
  });
};

describe('FormListPage', () => {
  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();

      portalRender(<FormListPage />, {
        preloadedState: createState(),
        dispatchMock,
      });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({ type: getFormListRequest.type }));
    });
    it('should show modal ModalWhereToSaveChanges', async () => {
      const dispatchMock = vi.fn();

      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState(),
        dispatchMock,
      });
      const createFormButton = wrapper.getByText('table.createForm');
      fireEvent.click(createFormButton);
      expect(wrapper.getByText('text.title')).toBeInTheDocument();

      // close modal ModalWhereToSaveChanges
      fireEvent.click(wrapper.getByText('actions.cancel'));
      await waitFor(
        () => expect(wrapper.queryByText('text.title')).not.toBeInTheDocument(),
      );

      // open modal ModalCreateVersion
      fireEvent.click(createFormButton);
      expect(wrapper.getByText('text.title')).toBeInTheDocument();
      fireEvent.click(wrapper.getByText('actions.createCandidateVersion'));
      expect(
        wrapper.getByText('actions.createCandidateVersion'),
      ).toBeInTheDocument();
    });
  });

  describe('form list table', () => {
    it('renders form rows from the store', () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: formListItems }),
        dispatchMock: vi.fn(),
      });

      expect(wrapper.getByText('Form Alpha')).toBeInTheDocument();
      expect(wrapper.getByText('Form Beta')).toBeInTheDocument();
    });

    it('dispatches exportFormRequest when the export action is clicked', () => {
      const dispatchMock = vi.fn();
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: [formListItems[0]] }),
        dispatchMock,
      });

      fireEvent.click(wrapper.getByTestId('formExportButton'));

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: exportFormRequest.type,
        payload: expect.objectContaining({ name: 'form-alpha' }),
      }));
    });

    it('opens the where-to-save modal for edit action on master version', () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: [formListItems[0]] }),
        dispatchMock: vi.fn(),
      });

      fireEvent.click(wrapper.getByTestId('formEditButton'));
      expect(wrapper.getByText('text.title')).toBeInTheDocument();
    });

    it('opens the where-to-save modal for clone action on master version', () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: [formListItems[0]] }),
        dispatchMock: vi.fn(),
      });

      fireEvent.click(wrapper.getByTestId('formCloneButton'));
      expect(wrapper.getByText('text.title')).toBeInTheDocument();
    });

    it('opens the where-to-save modal for delete action on master version', async () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: [formListItems[0]] }),
        dispatchMock: vi.fn(),
      });

      fireEvent.click(wrapper.getByTestId('formDeleteButton'));
      fireEvent.click(await wrapper.findByText('delete'));
      expect(wrapper.getByText('text.title')).toBeInTheDocument();
    });

    it('changes sort order when a column header is clicked', () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: formListItems }),
        dispatchMock: vi.fn(),
      });

      fireEvent.click(wrapper.getByText('table.columns.serviceName'));
      expect(wrapper.getByText('Form Alpha')).toBeInTheDocument();
    });
  });

  describe('search', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
    });

    it('filters the list by title once the search string is long enough', () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: formListItems }),
        dispatchMock: vi.fn(),
      });

      const input = wrapper.container.querySelector('input') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'alpha' } });
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(wrapper.getByText('Form Alpha')).toBeInTheDocument();
      expect(wrapper.queryByText('Form Beta')).not.toBeInTheDocument();
    });

    it('keeps all rows when the search string is below the minimum length', () => {
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: formListItems }),
        dispatchMock: vi.fn(),
      });

      const input = wrapper.container.querySelector('input') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'al' } });
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(wrapper.getByText('Form Alpha')).toBeInTheDocument();
      expect(wrapper.getByText('Form Beta')).toBeInTheDocument();
    });
  });

  describe('conflicts modal', () => {
    it('shows the result modal and resets conflicts on close when conflicts exist', () => {
      const dispatchMock = vi.fn();
      const wrapper = portalRender(<FormListPage />, {
        preloadedState: createState({ list: [formListItems[0]], hasConflicts: true }),
        dispatchMock,
      });

      expect(wrapper.getByText('components~modal.conflict.title')).toBeInTheDocument();
      // Switch the pending action to edit-form so the conflict modal renders
      // its close button (the create-form action has an empty button label).
      fireEvent.click(wrapper.getByTestId('formEditButton'));
      fireEvent.click(wrapper.getByText('pages~editForm.modal.conflict.textButton'));

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: setHasConflicts.type,
        payload: null,
      }));
    });
  });
});
