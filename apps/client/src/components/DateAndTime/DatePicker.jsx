import React, { useState, useEffect, useRef } from "react";
import { FaRegCalendarAlt } from "react-icons/fa";
import dayjs from "../../lib/dayjs";

const DatePicker = ({ hasError, value, onChange, placeholder = "MM/DD/YYYY" }) => {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef(null);

  const handleIconClick = () => {
    try {
      if (inputRef.current && typeof inputRef.current.showPicker === "function") {
        inputRef.current.showPicker();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const formatValue = nextValue => {
    if (!nextValue) return "";
    const date = dayjs(nextValue);
    return date.isValid() ? date.format("MM/DD/YYYY") : String(nextValue);
  };

  const parseTypedDate = text => {
    const valueText = String(text || "").trim();
    const match = valueText.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (!match) return null;

    const month = Number(match[1]);
    const day = Number(match[2]);
    const year = Number(match[3]);
    const parsed = new Date(year, month - 1, day);

    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    return parsed;
  };

  const commitValue = nextText => {
    const parsed = parseTypedDate(nextText);
    if (!parsed) return;
    onChange?.(parsed);
    setInputValue(formatValue(parsed));
  };

  useEffect(() => {
    setInputValue(formatValue(value));
  }, [value]);

  return (
    <div className="relative w-full">
      <div
        className={`relative flex items-center rounded-xl bg-white
         ${hasError ? "border-2 border-red-500 focus-within:ring-0" : "border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-blue-400"}`}
      >
        <div
          onClick={handleIconClick}
          className="absolute left-0 h-full w-14 flex items-center justify-center z-10 overflow-hidden cursor-pointer"
        >
          <FaRegCalendarAlt className="text-[22px] text-gray-400 pointer-events-none" aria-hidden="true" />
          <input
            ref={inputRef}
            type="date"
            className="absolute inset-0 opacity-0 w-full h-full pointer-events-none"
            value={value ? dayjs(value).format("YYYY-MM-DD") : ""}
            onChange={(e) => {
              const dateVal = e.target.value;
              if (dateVal) {
                const [y, m, d] = dateVal.split("-");
                const parsed = new Date(y, m - 1, d);
                onChange(parsed);
                setInputValue(formatValue(parsed));
              }
            }}
          />
        </div>

        <input
          type="text"
          inputMode="numeric"
          placeholder={placeholder}
          value={inputValue}
          onChange={(event) => {
            let val = event.target.value.replace(/\D/g, "");
            if (val.length > 8) val = val.substring(0, 8);
            
            let formatted = val;
            if (val.length > 4) {
              formatted = `${val.substring(0, 2)}/${val.substring(2, 4)}/${val.substring(4)}`;
            } else if (val.length > 2) {
              formatted = `${val.substring(0, 2)}/${val.substring(2)}`;
            }
            setInputValue(formatted);

            if (val.length === 8) {
              commitValue(formatted);
            }
          }}
          onBlur={() => commitValue(inputValue)}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          className={`w-full rounded-xl py-3 pl-12 pr-4 text-sm bg-white outline-none placeholder:text-gray-400 ${hasError ? "border-transparent" : "border-transparent"
            }`}
        />
      </div>
    </div>
  );
};

export default DatePicker;
