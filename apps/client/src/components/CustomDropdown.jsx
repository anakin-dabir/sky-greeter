import React, { useState } from "react";
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from "@headlessui/react";
import { ChevronDown, CheckCheck, Search } from "lucide-react";

export default function CustomDropdown({ label, value, onChange, options = [], placeholder = null, className = "w-full", fullObjAsValue = false, leftIcon = null, searchable = false }) {
  const [searchTerm, setSearchTerm] = useState("");

  const normalizedOptions = options.map(opt =>
    typeof opt === "object" ? { ...opt, disabled: opt.disabled ?? false } : { value: opt, label: String(opt), disabled: false }
  );

  const filteredOptions = searchTerm.trim() === ""
    ? normalizedOptions
    : normalizedOptions.filter(opt => opt.label.toLowerCase().includes(searchTerm.toLowerCase()));

  const currentLabel = normalizedOptions.find(o => o.value === (fullObjAsValue ? value.value : value))?.label ?? "";

  return (
    <div>
      {label && <label className="block text-sm font-medium text-black-heading mb-2">{label}</label>}

      <Listbox value={value} onChange={onChange}>
        <div className="relative">
          <ListboxButton
            className={`
              relative w-full cursor-pointer rounded-xl border border-gray-200 bg-white
              py-3.5 ${leftIcon ? "pl-11" : "pl-4"} pr-10 text-left text-sm
              focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all
              ${className}  
            `}
          >
            {leftIcon && (
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center">
                {leftIcon}
              </div>
            )}
            {(!value || value === "") ? <span className="text-gray-400 font-normal">{placeholder}</span> : <span className="text-black font-medium">{currentLabel}</span>}
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" strokeWidth={2} />
          </ListboxButton>

          <ListboxOptions
            modal={false}
            className="
              absolute mt-2 w-full
              rounded-xl border border-gray-100 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.08)] z-50
              focus:outline-none
              overflow-hidden
            "
          >
            {searchable && (
              <div className="p-3 border-b border-gray-100 sticky top-0 bg-white z-10">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-gray-50/50"
                    placeholder="Search location"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()} // Stop propagation here
                    onClick={(e) => e.stopPropagation()}   // Stop propagation here
                  />
                </div>
              </div>
            )}

            <div className="max-h-72 overflow-y-auto overflow-x-hidden p-1">
              {placeholder && searchTerm === "" && (
                <div className="px-3 pt-3 pb-2">
                  <span className="text-[14px] text-gray-400/80 font-normal">{placeholder}</span>
                  <div className="mt-3 border-t border-dashed border-gray-200 w-full" />
                </div>
              )}

              {filteredOptions.length === 0 ? (
                <div className="px-4 py-8 text-sm text-gray-400 text-center italic">No results found</div>
              ) : (
                filteredOptions.map((opt, i) => (
                  <ListboxOption
                    key={i}
                    value={fullObjAsValue ? opt : opt.value}
                    disabled={opt.disabled}
                    className="
                      relative cursor-pointer select-none block py-2.5 px-4 text-sm rounded-lg
                      data-[disabled]:text-gray-400 data-[disabled]:cursor-default
                      data-[focus]:bg-primary/5 data-[focus]:text-primary transition-colors
                      text-gray-700 font-medium
                    "
                  >
                    {({ selected, disabled }) => (
                      <div className="flex items-center justify-between">
                        <span>{opt.label}</span>
                        {selected && !disabled && (
                          <CheckCheck className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    )}
                  </ListboxOption>
                ))
              )}
            </div>
          </ListboxOptions>
        </div>
      </Listbox>
    </div>
  );
}
