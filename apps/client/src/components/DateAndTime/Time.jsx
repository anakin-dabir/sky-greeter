import { useEffect, useState, useRef } from "react";
import { FaRegClock } from "react-icons/fa";

function pad2(value) {
  return String(value).padStart(2, "0");
}

function formatTimeValue(value) {
  if (!value) return "";

  if (typeof value === "string") return value.replace(/[^0-9:]/g, "");

  const hour = Number(value.hour);
  const minute = Number(value.minute);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return "";

  return `${pad2(hour)}:${pad2(minute)}`;
}

function parseTypedTime(text, fallbackPeriod = "AM") {
  const valueText = String(text || "").trim();
  const match = valueText.match(/^(\d{1,2}):?(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;

  const rawHour = Number(match[1]);
  const minute = Number(match[2]);
  const parsedPeriod = String(match[3] || fallbackPeriod || "AM").toUpperCase();

  if (!Number.isFinite(rawHour) || !Number.isFinite(minute) || minute < 0 || minute > 59) {
    return null;
  }

  if (match[3]) {
    if (rawHour < 1 || rawHour > 12) return null;
    return {
      hour: pad2(rawHour),
      minute: pad2(minute),
      ampm: parsedPeriod,
    };
  }

  if (rawHour > 23) return null;

  const ampm = rawHour >= 12 ? "PM" : "AM";
  let hour = rawHour % 12;
  if (hour === 0) hour = 12;

  return {
    hour: pad2(hour),
    minute: pad2(minute),
    ampm,
  };
}

export default function Time({ value, onChange, hasError }) {
  const [displayValue, setDisplayValue] = useState(formatTimeValue(value));
  const [period, setPeriod] = useState(value?.ampm || "AM");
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

  useEffect(() => {
    setDisplayValue(formatTimeValue(value));
    setPeriod(value?.ampm || "AM");
  }, [value]);

  const commitValue = nextText => {
    const parsed = parseTypedTime(nextText, period);
    if (!parsed) return;
    setPeriod(parsed.ampm);
    setDisplayValue(`${parsed.hour}:${parsed.minute}`);
    onChange?.(parsed);
  };

  const togglePeriod = () => {
    const nextPeriod = period === "AM" ? "PM" : "AM";
    setPeriod(nextPeriod);

    const parsed = parseTypedTime(displayValue, nextPeriod);
    if (parsed) {
      parsed.ampm = nextPeriod;
      setDisplayValue(`${parsed.hour}:${parsed.minute}`);
      onChange?.(parsed);
    }
  };

  // Convert { hour, minute, ampm } to HH:mm for hidden native input
  let standardTimeStr = "";
  if (value && value.hour && value.minute) {
    let hr24 = parseInt(value.hour, 10);
    if (value.ampm === "PM" && hr24 < 12) hr24 += 12;
    if (value.ampm === "AM" && hr24 === 12) hr24 = 0;
    standardTimeStr = `${pad2(hr24)}:${pad2(value.minute)}`;
  }

  return (
    <div
      className={`flex w-full items-stretch overflow-hidden rounded-xl bg-white text-sm
       ${hasError ? "border-2 border-red-500 focus-within:ring-0" : "border border-gray-200 focus-within:ring-2 focus-within:ring-primary focus-within:border-blue-400"}`}
    >
      <div className="flex flex-1 items-center gap-3 px-3 py-3 relative">
        <div
          onClick={handleIconClick}
          className="absolute left-0 h-full w-12 flex items-center justify-center z-10 overflow-hidden cursor-pointer"
        >
          <FaRegClock className="pointer-events-none text-[22px] text-gray-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="time"
            className="absolute inset-0 opacity-0 w-full h-full pointer-events-none"
            value={standardTimeStr}
            onChange={(e) => {
              const timeVal = e.target.value;
              if (timeVal) {
                const [hrStr, minStr] = timeVal.split(":");
                let hr = parseInt(hrStr, 10);
                const ampm = hr >= 12 ? "PM" : "AM";
                if (hr > 12) hr -= 12;
                if (hr === 0) hr = 12;

                const parsed = {
                  hour: pad2(hr),
                  minute: minStr,
                  ampm,
                };
                onChange?.(parsed);
                setPeriod(ampm);
                setDisplayValue(`${pad2(hr)}:${minStr} ${ampm}`);
              }
            }}
          />
        </div>
        <input
          type="text"
          inputMode="numeric"
          placeholder="--:--"
          value={displayValue}
          onChange={(event) => {
            let val = event.target.value.replace(/\D/g, "");
            if (val.length > 4) val = val.substring(0, 4);

            let formatted = val;
            if (val.length > 2) {
              formatted = `${val.substring(0, 2)}:${val.substring(2)}`;
            }
            setDisplayValue(formatted);

            const parsed = parseTypedTime(formatted, period);
            if (parsed) {
              setPeriod(parsed.ampm);
              onChange?.(parsed);
            }
          }}
          onBlur={() => commitValue(displayValue)}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          className="w-full bg-transparent pl-8 text-[18px] font-medium text-[#1F2937] outline-none placeholder:text-gray-400"
        />
      </div>
      <button
        type="button"
        onClick={togglePeriod}
        className="min-w-[72px] self-stretch bg-[#47B0F3] px-4 text-[11px] font-bold text-white transition-colors hover:bg-[#3b99db]"
        aria-label={`Toggle time period to ${period === "AM" ? "PM" : "AM"}`}
      >
        {period}
      </button>
    </div>
  );
}
