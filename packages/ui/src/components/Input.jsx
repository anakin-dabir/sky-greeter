import { Input as HeroInput, Textarea } from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export function Input({
  value,
  onChange,
  placeholder = "",
  label = "",
  type = "text",
  color = "primary",
  error = false,
  errorMessage = "",
  isRequired = false,
  name = "name",
  password = false,
  textArea = false,
  className = "",
  containerClassName = "",
  ...rest
}) {
  const [isVisible, isVisibleSet] = useState(false);
  const toggleVisibility = () => isVisibleSet(pre => !pre);

  const Component = textArea ? Textarea : HeroInput;
  const EyeComponent = isVisible ? Eye : EyeOff;

  return (
    <Component
      value={value}
      onChange={onChange}
      labelPlacement="outside"
      min="0"
      isRequired={isRequired}
      label={label}
      type={isVisible ? "text" : type}
      color={color}
      placeholder={placeholder}
      variant="faded"
      isInvalid={error}
      errorMessage={errorMessage}
      name={name}
      classNames={{
        base: containerClassName,
        label: "text-gray-600 text-[15px] font-medium group-data-[focus-within=true]:text-primary",
        input: ["placeholder:text-foreground-500", "!text-foreground text-base", `${!textArea && "leading-0"}`],
        inputWrapper: [
          className,
          "border-none ring ring-default-200",
          "group-data-[hover=true]:bg-default-200 group-data-[hover=true]:!ring-default-200",
          "data-[focus=true]:!ring-primary data-[focus=true]:ring-2 data-[focus=true]:bg-default-100",
          "data-[hover=true]:!transition-all data-[focus=true]:!transition-all",
          "group-data-[invalid=true]:bg-danger-50 group-data-[invalid=true]:!ring-2 group-data-[invalid=true]:!ring-danger",
          "rounded-xl",
          "w-full",
          `${!textArea && "h-12"}`,
        ],
      }}
      {...(textArea ? { minRows: 4, maxRows: 4 } : {})}
      endContent={
        password && (
          <button onClick={toggleVisibility}>
            <EyeComponent className="text-default-500" size={18} />
          </button>
        )
      }
      {...rest}
    />
  );
}
