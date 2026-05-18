import { useState, useEffect, useMemo } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Select, SelectItem, Input, Switch } from "@heroui/react";
import { X } from "lucide-react";
import { useGetAirportLocationOptionsQuery, useUpsertAirportTierMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const TIERS = [
  { key: "TIER_1", label: "Tier 1" },
  { key: "TIER_2", label: "Tier 2" },
  { key: "TIER_3", label: "Tier 3" },
  { key: "TIER_4", label: "Tier 4" },
];

const formatTierLabel = (tier) => TIERS.find(item => item.key === tier)?.label || "";
const normalizeTierKey = (tier) => String(tier || "").trim().toUpperCase().replace(/\s+/g, "_");

export function AirportTierModal({ isOpen, onClose, airport, mode = "add" }) {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    tier: "",
    multiplier: "",
    fastTrack: false,
    privateTerminal: false,
    country: "",
    state: "",
    city: "",
  });
  const [saveAirportTier, { isLoading: isSaving }] = useUpsertAirportTierMutation();

  const { data: countriesResponse } = useGetAirportLocationOptionsQuery({}, { skip: !isOpen });
  const countries = countriesResponse?.data?.countries || [];
  const selectedCountryCode = useMemo(() => {
    const value = String(formData.country || "").trim();
    if (!value) return "";
    const match = countries.find(item => item.country === value || item.countryCode === value);
    return match?.countryCode || "";
  }, [countries, formData.country]);
  const { data: statesResponse } = useGetAirportLocationOptionsQuery(
    { country: selectedCountryCode },
    { skip: !isOpen || !selectedCountryCode }
  );
  const states = statesResponse?.data?.states || [];
  const selectedStateCode = useMemo(() => {
    const value = String(formData.state || "").trim();
    if (!value) return "";
    const match = states.find(item => item.state === value || item.stateCode === value);
    return match?.stateCode || "";
  }, [states, formData.state]);
  const { data: citiesResponse } = useGetAirportLocationOptionsQuery(
    { country: selectedCountryCode, state: selectedStateCode },
    { skip: !isOpen || !selectedCountryCode || !selectedStateCode }
  );

  const cities = citiesResponse?.data?.cities || [];

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && airport) {
      setFormData({
        name: airport.name || "",
        code: airport.code || "",
        tier: airport.tierKey || normalizeTierKey(airport.tier),
        multiplier: String(airport.multiplier || ""),
        fastTrack: Boolean(airport.fastTrack),
        privateTerminal: Boolean(airport.privateTerminal),
        country: airport.country || "",
        state: airport.state || "",
        city: airport.city || "",
      });
      return;
    }

    setFormData({
      name: "",
      code: "",
      tier: "",
      multiplier: "",
      fastTrack: false,
      privateTerminal: false,
      country: "",
      state: "",
      city: "",
    });
  }, [isOpen, mode, airport]);

  const stateOptions = useMemo(() => states.map(item => ({ key: item.state, label: item.state })), [states]);
  const cityOptions = useMemo(() => cities.map(item => ({ key: item.city, label: item.city })), [cities]);

  const handleSubmit = async () => {
    if (!formData.code || !formData.tier || !formData.country) return;

    await callApi(
      saveAirportTier,
      {
        airportCode: formData.code.trim().toUpperCase(),
        airportName: formData.name.trim(),
        tier: formData.tier,
        multiplier: Number(formData.multiplier || 0),
        fastTrack: formData.fastTrack,
        privateTerminal: formData.privateTerminal,
        country: formData.country,
        state: formData.state,
        city: formData.city,
      },
      { serverError: true, success: mode === "edit" ? "Airport tier updated" : "Airport tier created" },
      () => onClose()
    );
  };

  const isEdit = mode === "edit";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      hideCloseButton
      size="3xl"
      classNames={{
        base: "bg-white rounded-[32px] p-10",
        header: "p-0 mb-8",
        body: "p-0",
        footer: "p-0 mt-10"
      }}
    >
      <ModalContent>
        <ModalHeader className="flex justify-between items-center">
          <h2 className="text-[24px] font-bold text-[#0F172A]">{isEdit ? "Edit Airport Tiers" : "Add New Airport Tiers"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </ModalHeader>
        <ModalBody>
          <div className="grid grid-cols-2 gap-x-10 gap-y-7">
            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">Airport Name</label>
              <Input
                placeholder={isEdit ? "" : "Enter airport name"}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                variant="bordered"
                classNames={{
                  inputWrapper: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all",
                  input: "text-[15px] text-[#0F172A] font-medium"
                }}
              />
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">Airport Code</label>
              <Input
                placeholder={isEdit ? "" : "Enter airport code"}
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                variant="bordered"
                classNames={{
                  inputWrapper: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all",
                  input: "text-[15px] text-[#0F172A] font-medium"
                }}
              />
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">Tiers</label>
              <Select
                placeholder={isEdit ? "" : "Select a tier"}
                selectedKeys={formData.tier ? new Set([formData.tier]) : new Set()}
                onSelectionChange={(keys) => setFormData({ ...formData, tier: Array.from(keys)[0] || "" })}
                variant="bordered"
                classNames={{
                  trigger: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] data-[open=true]:border-[#3B82F6] transition-all",
                  value: "text-[15px] text-[#0F172A] font-medium",
                }}
                renderValue={() => formatTierLabel(formData.tier)}
              >
                {TIERS.map((tier) => (
                  <SelectItem key={tier.key} value={tier.key}>{tier.label}</SelectItem>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">Multiplier</label>
              <Input
                placeholder={isEdit ? "" : "Add multiplier"}
                value={formData.multiplier}
                onChange={(e) => setFormData({ ...formData, multiplier: e.target.value })}
                variant="bordered"
                classNames={{
                  inputWrapper: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all",
                  input: "text-[15px] text-[#0F172A] font-medium"
                }}
              />
            </div>

            <div className="flex flex-col justify-between py-1">
              <div className="flex items-center gap-4 py-2">
                <Switch
                  isSelected={formData.fastTrack}
                  onValueChange={(val) => setFormData({ ...formData, fastTrack: val })}
                  size="sm"
                  classNames={{
                    wrapper: "group-data-[selected=true]:bg-[#001C34] bg-[#E2E8F0]",
                    thumb: "group-data-[selected=true]:bg-[#FFFFFF] bg-[#001A24]"
                  }}
                />
                <span className="text-[14px] font-medium text-[#344054]">Fast Track</span>
              </div>
              <div className="flex items-center gap-4 py-2">
                <Switch
                  isSelected={formData.privateTerminal}
                  onValueChange={(val) => setFormData({ ...formData, privateTerminal: val })}
                  size="sm"
                  classNames={{
                    wrapper: "group-data-[selected=true]:bg-[#001C34] bg-[#E2E8F0]",
                    thumb: "group-data-[selected=true]:bg-[#FFFFFF] bg-[#001A24]"
                  }}
                />
                <span className="text-[14px] font-medium text-[#344054]">Private Terminal</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">Country</label>
              <Select
                placeholder={isEdit ? "" : "Select airport country"}
                selectedKeys={formData.country ? new Set([formData.country]) : new Set()}
                onSelectionChange={(keys) => {
                  const country = Array.from(keys)[0] || "";
                  setFormData({ ...formData, country, state: "", city: "" });
                }}
                variant="bordered"
                classNames={{
                  trigger: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] data-[open=true]:border-[#3B82F6] transition-all",
                  value: "text-[15px] text-[#0F172A] font-medium",
                }}
              >
                {countries.map((country) => (
                  <SelectItem key={country.country} value={country.country}>{country.country}</SelectItem>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">State</label>
              <Select
                placeholder={isEdit ? "" : "Select airport state"}
                selectedKeys={formData.state ? new Set([formData.state]) : new Set()}
                onSelectionChange={(keys) => {
                  const state = Array.from(keys)[0] || "";
                  setFormData({ ...formData, state, city: "" });
                }}
                variant="bordered"
                isDisabled={!formData.country}
                classNames={{
                  trigger: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] data-[open=true]:border-[#3B82F6] transition-all",
                  value: "text-[15px] text-[#0F172A] font-medium",
                }}
              >
                {stateOptions.map((state) => (
                  <SelectItem key={state.key} value={state.key}>{state.label}</SelectItem>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[14px] font-medium text-[#344054]">City</label>
              <Select
                placeholder={isEdit ? "" : "Select airport city"}
                selectedKeys={formData.city ? new Set([formData.city]) : new Set()}
                onSelectionChange={(keys) => setFormData({ ...formData, city: Array.from(keys)[0] || "" })}
                variant="bordered"
                isDisabled={!formData.country || !formData.state}
                classNames={{
                  trigger: "h-14 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] data-[open=true]:border-[#3B82F6] transition-all",
                  value: "text-[15px] text-[#0F172A] font-medium",
                }}
              >
                {cityOptions.map((city) => (
                  <SelectItem key={city.key} value={city.key}>{city.label}</SelectItem>
                ))}
              </Select>
            </div>
          </div>
        </ModalBody>
        <ModalFooter className="flex justify-end gap-5">
          <Button
            onPress={onClose}
            className="h-[56px] px-10 bg-white border border-[#EAECF0] rounded-full text-[16px] font-semibold text-[#344054] hover:bg-gray-50 transition-all"
          >
            Close
          </Button>
          <Button
            onPress={handleSubmit}
            isLoading={isSaving}
            className="h-[56px] px-10 bg-[#001C34] rounded-full text-[16px] font-semibold text-white hover:bg-[#002a4d] transition-all"
          >
            {isEdit ? "Save Changes" : "Create Airport Tier"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
