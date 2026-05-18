import { Controller } from "react-hook-form";
import { Input } from ".";
import { handleNumberChange } from "../utils";

/**
 * @param {{
 *  name: string;
 *  strictNumber?: boolean;
 *  control: any;
 *  rules: object;
 *  placeholder?: string;
 *  label?: string;
 *  type?: string;
 *  color?: string;
 *  isRequired?: boolean;
 *  password?: boolean;
 *  textArea?: boolean;
 *  className?: string;
 *  containerClassName?: string
 * }} param0
 * @returns {import("react").JSX.Element}
 */
export function ControlledInput({ strictNumber = false, name, control, rules, ...props }) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        return (
          <Input
            value={value}
            onChange={e => {
              strictNumber ? handleNumberChange(e, onChange) : onChange(e.target.value);
            }}
            error={!!error}
            errorMessage={error?.message}
            {...props}
          />
        );
      }}
    />
  );
}
