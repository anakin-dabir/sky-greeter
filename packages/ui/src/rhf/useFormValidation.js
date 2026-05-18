import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { sanitizeForReset } from "./utils/sanitizeForReset";
import isEqual from "react-fast-compare";

export const useFormValidation = ({ defaultValues = {}, mode = "onSubmit", onSubmit }) => {
  const [baseValue, baseValueSet] = useState(defaultValues);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, dirtyFields, isDirty: nativeIsDirty },
    reset,
    watch,
    setValue,
  } = useForm({
    defaultValues: baseValue,
    mode,
  });

  const onFormSubmit = handleSubmit(data => {
    if (onSubmit) return onSubmit(data);
  });

  const values = watch();
  const isDirty = useMemo(() => !isEqual(values, baseValue), [values, baseValue]);

  const helpers = {
    resetForm: maybeValues => {
      const isEvent = maybeValues && typeof maybeValues === "object" && ("target" in maybeValues || "type" in maybeValues || "pointerType" in maybeValues);
      const newDefaultValues = isEvent ? undefined : maybeValues;

      const merged =
        newDefaultValues && typeof newDefaultValues === "object" && Object.keys(newDefaultValues).length
          ? sanitizeForReset(baseValue, newDefaultValues)
          : baseValue;

      baseValueSet(merged);
      reset(merged);
    },
    setFieldValue: (fieldName, value, options = {}) =>
      setValue(fieldName, value, {
        shouldValidate: true,
        shouldDirty: true,
        ...options,
      }),
  };

  return {
    control,
    handleSubmit: onFormSubmit,
    reset,
    watch,
    isDirty,
    isSubmitting,
    dirtyFields,
    nativeIsDirty,
    ...helpers,
  };
};
