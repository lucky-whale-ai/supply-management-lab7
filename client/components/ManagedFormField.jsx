import { Controller } from "react-hook-form";
import { FormField } from "./FormField.jsx";

export function ManagedFormField({ control, field, name = field.name, onValueChange, ...props }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: input, fieldState }) => (
        <FormField
          {...props}
          field={field}
          value={input.value}
          inputRef={input.ref}
          onBlur={input.onBlur}
          onChange={(_name, value) => {
            input.onChange(value);
            onValueChange?.(value);
          }}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
