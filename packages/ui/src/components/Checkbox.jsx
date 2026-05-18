import { Check, X } from "lucide-react";
import { Controller } from "react-hook-form";

export function Checkbox({ control, name = "", value, onChange }) {
  return control ? (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange } }) => {
        return <CheckBoxButton name={name} value={value} onChange={onChange} />;
      }}
    />
  ) : (
    <CheckBoxButton value={value} onChange={onChange} name={name} />
  );
}

const CheckBoxButton = ({ name, value, onChange }) => {
  return (
    <label className="relative inline-flex shrink-0 items-center cursor-pointer">
      <input id={name} type="checkbox" className="sr-only peer" checked={!!value} onChange={e => onChange?.(e.target.checked)} />
      <div className="max-sm:w-[42px] sm:w-14 max-sm:h-[24px] sm:h-8 bg-red-500 rounded-full peer-checked:bg-green-500 transition-colors duration-200" />
      <span
        aria-hidden
        className="absolute max-sm:top-0.5 sm:top-1/2 sm:-translate-y-1/2 
                max-sm:peer-not-checked:left-0.5 sm:peer-not-checked:left-1 
                max-sm:size-[20px] sm:size-[26px] bg-white rounded-full 
                transition-transform duration-200 ease-in-out 
                peer-checked:translate-x-full flex shrink-0 items-center justify-center"
      >
        {value ? <Check size={15} strokeWidth={3} className="text-green-500" /> : <X size={15} strokeWidth={3} className="text-red-600" />}
      </span>
    </label>
  );
};
