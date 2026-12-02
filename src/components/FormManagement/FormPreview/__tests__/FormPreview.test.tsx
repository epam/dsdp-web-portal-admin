import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useForm, FormProvider } from 'react-hook-form';
import { render, screen } from '#shared/utils/testUtils';
import { prepareSubmissions } from '#web-components/components/Form/utils';
import FormPreview from '../FormPreview';

vi.mock('../FormPreview.styles', () => ({ default: () => ({}) }));

vi.mock('components/FormManagement/FormInvalidJson', () => ({
  default: () => <div data-xpath="form-invalid-json" />,
}));

vi.mock('#web-components/exports/formio', () => ({
  Formio: { setBaseUrl: vi.fn() },
}));

vi.mock('#web-components/components/Form', () => ({
  default: ({ components, onChange }: {
    components: unknown[]; onChange: (s: unknown) => void;
  }) => (
    <div data-xpath="formio-form" data-components={JSON.stringify(components)}>
      <button type="button" onClick={() => onChange({ data: { field: 'value' } })}>EmitChange</button>
    </div>
  ),
}));

vi.mock('#web-components/components/Form/utils', () => ({
  prepareSubmissions: vi.fn(() => ({ data: { field: 'prepared' } })),
}));

vi.mock('#shared/utils/common', () => ({
  getEvalContext: vi.fn(() => ({})),
  getResourceBundlesFromNamespaces: vi.fn(() => ({})),
}));

vi.mock('utils', () => ({
  removeCustomClass: vi.fn((components: unknown[]) => components),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: {
      language: 'en',
      t: (key: string) => key,
      getFixedT: () => (key: string) => key,
    },
  }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

function FormWrapper({ children, defaultValues }: Readonly<{
  children: React.ReactNode; defaultValues: Record<string, unknown>;
}>) {
  const methods = useForm({ defaultValues });
  return <FormProvider {...methods}>{children}</FormProvider>;
}

describe('FormPreview', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the invalid-json warning instead of the form', () => {
    render(
      <FormWrapper defaultValues={{ jsonSchemeIsInValid: true, formSchema: { components: [] } }}>
        <FormPreview />
      </FormWrapper>,
    );
    expect(screen.getByTestId('form-invalid-json')).toBeInTheDocument();
    expect(screen.queryByTestId('formio-form')).not.toBeInTheDocument();
  });

  it('renders the formio form with the schema components', () => {
    const components = [{ key: 'firstName', type: 'textfield' }];
    render(
      <FormWrapper defaultValues={{ jsonSchemeIsInValid: false, formSchema: { components } }}>
        <FormPreview />
      </FormWrapper>,
    );
    const form = screen.getByTestId('formio-form');
    expect(JSON.parse(form.getAttribute('data-components') as string)).toEqual(components);
  });

  it('defaults to an empty component list when the schema is missing', () => {
    render(
      <FormWrapper defaultValues={{ jsonSchemeIsInValid: false }}>
        <FormPreview />
      </FormWrapper>,
    );
    const form = screen.getByTestId('formio-form');
    expect(JSON.parse(form.getAttribute('data-components') as string)).toEqual([]);
  });

  it('prepares submissions when the form emits a change', () => {
    render(
      <FormWrapper defaultValues={{ jsonSchemeIsInValid: false, formSchema: { components: [] } }}>
        <FormPreview />
      </FormWrapper>,
    );
    screen.getByText('EmitChange').click();
    expect(prepareSubmissions).toHaveBeenCalledWith(
      [],
      { data: { field: 'value' } },
      { isFormData: true, forStorage: true },
    );
  });
});
