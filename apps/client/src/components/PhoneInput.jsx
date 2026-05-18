"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

const countries = [
  { code: "US", dialCode: "+1", flag: "https://flagcdn.com/us.svg" }, // United States
  { code: "CA", dialCode: "+1", flag: "https://flagcdn.com/ca.svg" }, // Canada
  { code: "GB", dialCode: "+44", flag: "https://flagcdn.com/gb.svg" }, // United Kingdom
  { code: "AU", dialCode: "+61", flag: "https://flagcdn.com/au.svg" }, // Australia
  { code: "AE", dialCode: "+971", flag: "https://flagcdn.com/ae.svg" }, // United Arab Emirates
  { code: "SA", dialCode: "+966", flag: "https://flagcdn.com/sa.svg" }, // Saudi Arabia
  { code: "EG", dialCode: "+20", flag: "https://flagcdn.com/eg.svg" }, // Egypt
  { code: "IN", dialCode: "+91", flag: "https://flagcdn.com/in.svg" }, // India
  { code: "PK", dialCode: "+92", flag: "https://flagcdn.com/pk.svg" }, // Pakistan
  { code: "NG", dialCode: "+234", flag: "https://flagcdn.com/ng.svg" }, // Nigeria
  { code: "FR", dialCode: "+33", flag: "https://flagcdn.com/fr.svg" }, // France
  { code: "DE", dialCode: "+49", flag: "https://flagcdn.com/de.svg" }, // Germany
  { code: "JP", dialCode: "+81", flag: "https://flagcdn.com/jp.svg" }, // Japan
  { code: "CN", dialCode: "+86", flag: "https://flagcdn.com/cn.svg" }, // China
  { code: "BR", dialCode: "+55", flag: "https://flagcdn.com/br.svg" }, // Brazil
  { code: "RU", dialCode: "+7", flag: "https://flagcdn.com/ru.svg" }, // Russia
];


export default function PhoneInput({ value, onChange }) {
  const [phone, setPhone] = useState(value ? value.replace(/^\+\d+\s?/, '') : "");
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const wrapperRef = useRef(null);
  const [dropdownWidth, setDropdownWidth] = useState(0);

  // Match dropdown width to input area
  useEffect(() => {
    if (wrapperRef.current) {
      const inputArea = wrapperRef.current.querySelector(".input-area");
      if (inputArea) setDropdownWidth(inputArea.offsetWidth);
    }
  }, [wrapperRef.current, dropdownOpen]);

  const updateValue = (val) => {
    setPhone(val);
    if (onChange) {
      onChange(`${selectedCountry.dialCode}${val}`);
    }
  };

  const handleInputChange = (e) => {
    // Remove all non-digit characters
    const cleaned = e.target.value.replace(/\D/g, "");
    setPhone(cleaned);

    // Send full number with + and country code
    if (onChange) {
      onChange(`${selectedCountry.dialCode}${cleaned}`);
    }
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setDropdownOpen(false);
    if (onChange) {
      onChange(`${country.dialCode}${phone}`);
    }
  };
  return (
    <div className="w-full relative" ref={wrapperRef}>
      <div className="flex items-center rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm focus-within:ring-2 focus-within:ring-primary focus-within:border-blue-400 input-area">
        {/* Flag + code */}
        <div
          className="flex items-center gap-1 pr-2 border-r border-gray-200 cursor-pointer w-[90px] flex-shrink-0"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          <img
            src={selectedCountry.flag}
            alt={`${selectedCountry.code} Flag`}
            className="h-5 w-5 rounded-full object-cover"
          />
          <span className="text-gray-400 text-sm ml-1 font-bold">{selectedCountry.code}{selectedCountry.dialCode}</span>
          <ChevronDown size={14} className="text-gray-500" />
        </div>

        {/* Phone input */}
        <input
          type="tel"
          value={phone}
          onChange={handleInputChange}
          placeholder="(000)-000-0000"
          className="flex-1 pl-3 outline-none text-[#1A1A1A] placeholder-gray-400 text-sm font-medium"
          required
        />
      </div>

      {/* Dropdown menu */}
      {dropdownOpen && (
        <div
          className="absolute mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10"
          style={{ width: dropdownWidth }}
        >
          {countries.map((country) => (
            <div
              key={country.code}
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleCountrySelect(country)}
            >
              <img
                src={country.flag}
                alt={`${country.code} Flag`}
                className="h-5 w-5 rounded-full"
              />
              <span className="text-gray-700 text-sm">{country.dialCode}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
