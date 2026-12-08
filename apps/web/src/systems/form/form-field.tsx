import React from 'react';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Input, type InputProps } from '@/components/ui';

export interface ControlledInputFieldProps<TFieldValues extends FieldValues>
  extends Omit<InputProps, 'name' | 'value' | 'onChange' | 'onBlur' | 'error'> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
}

export function ControlledInputField<TFieldValues extends FieldValues>({
  control,
  name,
  ...inputProps
}: ControlledInputFieldProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          {...inputProps}
          {...field}
          value={field.value ?? ''}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
