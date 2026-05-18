import { cn, Select as HeroSelect, SelectItem } from "@heroui/react";
import { useMemo } from "react";

export function Select({
  label = "",
  placeholder = "Select an item",
  color = "primary",
  error = false,
  errorMessage = "",
  selectItems = [],
  name = "",
  multiple = false,
  register,
  validation,
  value,
  onChange = () => {},
  disabled = false,
  triggerClassName,
  defaultSelectedKeys = [],
  valueKey = "value",
  labelKey = "label",
  allowEmptySelect = true,
  loading = false,
  defaultPlaceHolder = "",
  textClassName = "",
}) {
  selectItems = [{ [labelKey]: placeholder, disabled: true }, ...selectItems];

  const selectableValues = useMemo(
    () =>
      new Set(
        selectItems
          .map(item => item?.[valueKey])
          .filter(itemValue => itemValue !== undefined && itemValue !== null && itemValue !== "")
          .map(itemValue => String(itemValue))
      ),
    [selectItems, valueKey]
  );

  const normalizedValue = useMemo(() => {
    const toAllowedSet = rawValues =>
      new Set(rawValues.filter(itemValue => selectableValues.has(String(itemValue))));

    if (value instanceof Set) return toAllowedSet(Array.from(value));
    if (Array.isArray(value)) return toAllowedSet(value);
    if (value === null || value === undefined || value === "") return new Set();
    return selectableValues.has(String(value)) ? new Set([value]) : new Set();
  }, [value, selectableValues]);

  return (
    <HeroSelect
      aria-label="select"
      name={name}
      isDisabled={disabled}
      selectionMode={multiple ? "multiple" : "single"}
      label={label}
      labelPlacement="outside"
      placeholder={defaultPlaceHolder || placeholder}
      variant="faded"
      isLoading={loading}
      color={color}
      selectedKeys={normalizedValue}
      onSelectionChange={keys => {
        if (!allowEmptySelect && keys.size === 0) return;
        if (multiple) {
          onChange(Array.from(keys));
        } else {
          onChange(Array.from(keys)[0] || "");
        }
      }}
      defaultSelectedKeys={defaultSelectedKeys}
      isInvalid={error}
      errorMessage={errorMessage}
      {...(register ? register(name, validation) : {})}
      showScrollIndicators
      classNames={{
        value: cn("group-data-[has-value=true]:!text-foreground text-base !text-foreground-500", textClassName),
        trigger: [
          triggerClassName,
          "border-none ring ring-default-200",
          "data-[hover=true]:bg-default-200 data-[hover=true]:ring-default-200",
          "data-[open=true]:!ring-primary data-[open=true]:!bg-default-100 data-[open=true]:!ring-2",
          "group-data-[invalid=true]:bg-danger-50 group-data-[invalid=true]:!ring-danger group-data-[invalid=true]:!ring-2",
          "rounded-xl w-full h-12",
        ],
        base: "opacity-100",
        selectorIcon: "text-black",
        label: "text-gray-600 text-[15px] font-medium group-has-[button[data-open='true']]:text-primary",
      }}
      popoverProps={{ shouldBlockScroll: false }}
    >
      {selectItems.map(item => {
        const isLabel = item?.disabled;
        return (
          <SelectItem
            key={item[valueKey]}
            isReadOnly={isLabel}
            style={
              isLabel
                ? {
                    borderBottom: "1.5px dashed #9CA3AF",
                    borderImage: "repeating-linear-gradient(to right, #9CA3AF 0, #9CA3AF 8px, transparent 4px, transparent 15px) 1",
                  }
                : {}
            }
            classNames={{
              title: isLabel ? "leading-4 text-[#9CA3AF]" : "text-gray-700",
              base: isLabel
                ? "!bg-white cursor-default rounded-none px-1 !pb-3 mb-2"
                : "data-[hover=true]:!bg-gray-100 data-[focus=true]:!bg-gray-100 data-[selected=true]:!bg-white-bg rounded-lg data-[selected=true]:!text-primary",
            }}
          >
            {item[labelKey]}
          </SelectItem>
        );
      })}
    </HeroSelect>
  );
}
