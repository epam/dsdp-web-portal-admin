import React from 'react';
import {
  describe, it, expect, vi, beforeEach,
} from 'vitest';
import { useForm, FormProvider } from 'react-hook-form';
import { render, screen, fireEvent } from '#shared/utils/testUtils';
import FormCode from '../FormCode';

vi.mock('../FormCode.styles', () => ({ default: () => ({}) }));

vi.mock('components/FormManagement/FormInvalidJson', () => ({
  default: () => <div data-xpath="form-invalid-json" />,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: vi.fn() },
}));

vi.mock('#web-components/components/FormControls/Input', () => ({
  default: ({ value, onChange, disabled }: {
    value: string; onChange: (v: string) => void; disabled?: boolean;
  }) => (
    <textarea
      data-xpath="json-input"
      value={value || ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
}));

type WrapperProps = {
  children: React.ReactNode;
  defaultValues: Record<string, unknown>;
  onForm?: (methods: ReturnType<typeof useForm>) => void;
};

function FormWrapper({ children, defaultValues, onForm }: Readonly<WrapperProps>) {
  const methods = useForm({ defaultValues });
  onForm?.(methods);
  return <FormProvider {...methods}>{children}</FormProvider>;
}

const baseValues = {
  title: 'My form',
  path: 'my-form',
  type: { value: 'form', label: 'form' },
  roles: ['admin'],
  showOnCardList: true,
  formSchema: { components: [] },
};

describe('FormCode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('serializes the form values into the json textarea', () => {
    render(
      <FormWrapper defaultValues={baseValues}>
        <FormCode />
      </FormWrapper>,
    );
    const textarea = screen.getByTestId('json-input') as HTMLTextAreaElement;
    const json = JSON.parse(textarea.value);
    expect(json.title).toBe('My form');
    expect(json.path).toBe('my-form');
    expect(json.type).toBe('form');
    // non-card forms must not expose card-only fields
    expect(json.roles).toBeUndefined();
    expect(json.showOnCardList).toBeUndefined();
  });

  it('includes roles and card visibility for card forms', () => {
    render(
      <FormWrapper defaultValues={{ ...baseValues, type: { value: 'card', label: 'card' } }}>
        <FormCode />
      </FormWrapper>,
    );
    const textarea = screen.getByTestId('json-input') as HTMLTextAreaElement;
    const json = JSON.parse(textarea.value);
    expect(json.roles).toEqual(['admin']);
    expect(json.showOnCardList).toBe(true);
  });

  it('updates form values when valid json is entered', () => {
    let formMethods: ReturnType<typeof useForm> | undefined;
    render(
      <FormWrapper defaultValues={baseValues} onForm={(m) => { formMethods = m; }}>
        <FormCode />
      </FormWrapper>,
    );
    const textarea = screen.getByTestId('json-input') as HTMLTextAreaElement;
    const updated = JSON.stringify({
      title: 'Renamed', path: 'renamed', type: 'form', components: [],
    });

    fireEvent.change(textarea, { target: { value: updated } });

    expect(formMethods?.getValues('title')).toBe('Renamed');
    expect(formMethods?.getValues('path')).toBe('renamed');
    expect(formMethods?.getValues('jsonSchemeIsInValid')).toBe(false);
    expect(screen.queryByTestId('form-invalid-json')).not.toBeInTheDocument();
  });

  it('flags invalid json and shows the warning', () => {
    let formMethods: ReturnType<typeof useForm> | undefined;
    render(
      <FormWrapper defaultValues={baseValues} onForm={(m) => { formMethods = m; }}>
        <FormCode />
      </FormWrapper>,
    );
    const textarea = screen.getByTestId('json-input') as HTMLTextAreaElement;

    fireEvent.change(textarea, { target: { value: '{not valid json' } });

    expect(formMethods?.getValues('jsonSchemeIsInValid')).toBe(true);
    expect(screen.getByTestId('form-invalid-json')).toBeInTheDocument();
  });

  it('disables the editor in read-only mode', () => {
    render(
      <FormWrapper defaultValues={baseValues}>
        <FormCode isReadOnly />
      </FormWrapper>,
    );
    expect(screen.getByTestId('json-input')).toBeDisabled();
  });
});
