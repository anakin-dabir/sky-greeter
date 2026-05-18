import { useState, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Select, SelectItem } from "@heroui/react";
import { X } from "lucide-react";

const PRICING_TYPES = [
  { key: "RESERVATION", label: "Per / Reservation" },
  { key: "HOURS", label: "Per / Hours" },
  { key: "FLAT_RATE", label: "Flat Rate" },
  { key: "ROUND_TRIP", label: "Round Trip" },
];

const CURRENCIES = [
  { key: "USD", label: "USD" },
  { key: "EUR", label: "EUR" },
  { key: "GBP", label: "GBP" },
];

export function PricingEditModal({ isOpen, onClose, service, onUpdate }) {
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState("");
  const [pricingType, setPricingType] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [totalTimeBooked, setTotalTimeBooked] = useState("");
  const [totalRevenue, setTotalRevenue] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && service) {
      setTag(service.name || "");
      setDescription(service.description || "");
      setFeatures(Array.isArray(service.features) ? service.features.join("\n") : "");
      setPricingType(service.rawPricingType || "");
      setAmount(String(service.amount ?? ""));
      setCurrency(service.currency || "USD");
      setTotalTimeBooked(String(service.totalTimeBooked || 0).replace(/,/g, ""));
      setTotalRevenue(String(service.totalRevenue || 0));
    }
  }, [isOpen, service]);

  if (!service) return null;

  const handleSubmit = async () => {
    setLoading(true);
    const updatedFields = {
      tag,
      description,
      features: features.split("\n").filter(f => f.trim()),
      pricingType,
      account: Number(amount),
      currency,
      totalTimeBooked: Number(totalTimeBooked),
      totalRevenue: Number(totalRevenue),
    };
    await onUpdate(updatedFields);
    setLoading(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      hideCloseButton
      size="4xl"
      scrollBehavior="inside"
      classNames={{
        base: "bg-white rounded-[32px] p-8",
        header: "p-0 mb-6",
        body: "p-0 custom-scroll",
        footer: "p-0 mt-10"
      }}
    >
      <ModalContent>
        <ModalHeader className="flex justify-between items-center">
          <div className="w-full border border-[#E4E4E7] rounded-[12px] p-4 text-center mt-6">
            <h2 className="text-[16px] lg:text-[20px] font-bold text-[#001C34] mb-2 truncate">Editing {service.name} Details</h2>
            <p className="text-[#344256] font-[400]">Modify service configuration and base statistics</p>
          </div>
          <button onClick={onClose} className="absolute right-8 top-4 text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </ModalHeader>
        <ModalBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#001C34]">Service Name</label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="h-14 px-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-[#001C34] font-medium"
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#001C34]">Pricing Type</label>
              <Select
                selectedKeys={pricingType ? new Set([pricingType]) : new Set()}
                onSelectionChange={(keys) => setPricingType(Array.from(keys)[0] || "")}
                variant="bordered"
                classNames={{ trigger: "min-h-[56px] rounded-2xl border-gray-200" }}
              >
                {PRICING_TYPES.map((t) => (
                  <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-bold text-[#001C34]">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="p-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-[#001C34] font-medium resize-none"
              />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-bold text-[#001C34]">Features (one per line)</label>
              <textarea
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                rows={4}
                className="p-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-[#001C34] font-medium resize-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#001C34]">Amount</label>
              <div className="flex items-center border border-gray-200 rounded-2xl overflow-hidden h-14 focus-within:ring-2 focus-within:ring-[#001C34]/5 focus-within:border-[#001C34] transition-all">
                <div className="flex-1 flex items-center px-4 gap-2">
                  <span className="text-gray-500 font-medium">($)</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-transparent border-none focus:outline-none text-[#001C34] font-medium"
                  />
                </div>
                <div className="h-8 w-[1px] bg-gray-200"></div>
                <Select
                  selectedKeys={new Set([currency])}
                  onSelectionChange={(keys) => setCurrency(Array.from(keys)[0] || "USD")}
                  variant="flat"
                  className="w-24"
                  classNames={{
                    trigger: "h-14 bg-transparent border-none shadow-none focus:bg-transparent",
                    value: "text-[#001C34] font-bold"
                  }}
                >
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
                  ))}
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#001C34]">Total Revenue</label>
              <div className="flex items-center border border-gray-200 rounded-2xl overflow-hidden h-14">
                <div className="flex-1 flex items-center px-4 gap-2 bg-gray-50">
                  <span className="text-gray-500 font-medium">($)</span>
                  <input
                    type="number"
                    value={totalRevenue}
                    onChange={(e) => setTotalRevenue(e.target.value)}
                    className="w-full bg-transparent border-none focus:outline-none text-[#001C34] font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#001C34]">Total Time Booked</label>
              <input
                type="number"
                value={totalTimeBooked}
                onChange={(e) => setTotalTimeBooked(e.target.value)}
                className="h-14 px-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-[#001C34] font-medium"
              />
            </div>
          </div>

          <div className="mt-10 p-4 bg-orange-50 rounded-2xl border border-orange-100">
            <h4 className="text-orange-800 font-bold mb-1">Please Note:</h4>
            <p className="text-orange-700/80 text-[13px] font-[400] leading-relaxed">
              Updates to live stats (Total Time Booked/Revenue) will be reflected in reports. Core service changes such as pricing and features will apply to all future reservations.
            </p>
          </div>
        </ModalBody>
        <ModalFooter className="flex gap-4">
          <Button
            onPress={onClose}
            variant="bordered"
            isDisabled={loading}
            className="flex-1 h-14 rounded-full border-gray-200 text-gray-700 font-medium text-[16px]"
          >
            Cancel
          </Button>
          <Button
            onPress={handleSubmit}
            isLoading={loading}
            className="flex-1 h-14 rounded-full bg-[#001C34] text-white font-medium text-[16px]"
          >
            Update Service
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
