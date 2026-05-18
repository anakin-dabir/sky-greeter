import { ChevronRight, Landmark, Plus, Trash2, Check, Search, Filter, ChevronDown, Download, Mail } from "lucide-react";
import { Modal } from "@ui/components";
import { useCurrency } from "@ui/hooks";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { CustomPayoutRow } from "./CustomPayoutRow";
import { useEffect, useMemo, useState } from "react";

function maskNumber(value = "") {
  const digits = String(value).replace(/\D/g, "");
  const last4 = digits.slice(-4);
  return last4 ? `**** **** **** ${last4}` : "**** **** ****";
}

function maskEmail(value = "") {
  const [local = "", domain = ""] = String(value).split("@");
  if (!local && !domain) return "Not provided";
  const head = local.slice(0, 3);
  return `${head || "***"}********${domain ? ` @ ${domain}` : ""}`;
}

function normalizeMethodType(method = "") {
  const normalized = String(method).trim();
  if (normalized === "Credit Card") return "CARD";
  if (normalized === "Bank Transfer") return "BANK_TRANSFER";
  if (normalized === "PayPal") return "PAYPAL";
  return normalized.toUpperCase();
}

function buildPayoutMethodPayload(method, form) {
  if (method === "Credit Card") {
    const exp = `${form.expMonth || "--"}/${form.expYear || "--"}`;
    return {
      type: normalizeMethodType(method),
      label: "Credit Card",
      detail: maskNumber(form.cardNumber),
      sub: `${form.cardholderName || "Cardholder"} • Expires ${exp}`,
      metadata: {
        cardholderName: form.cardholderName,
        expMonth: form.expMonth,
        expYear: form.expYear,
        billingAddress: form.billingAddress,
        city: form.city,
        state: form.state,
        country: form.country,
      },
      isDefault: Boolean(form.makeDefault),
    };
  }

  if (method === "Bank Transfer") {
    return {
      type: normalizeMethodType(method),
      label: form.bankName || "Bank Transfer",
      detail: maskNumber(form.accountNumber),
      sub: `${form.accountName || "Account"}${form.accountType ? ` • ${form.accountType}` : ""}`,
      metadata: {
        accountName: form.accountName,
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        routingNumber: form.routingNumber,
        accountType: form.accountType,
        billingAddress: form.billingAddress,
        city: form.city,
        state: form.state,
        country: form.country,
      },
      isDefault: Boolean(form.makeDefault),
    };
  }

  return {
    type: normalizeMethodType(method),
    label: "PayPal",
    detail: maskEmail(form.paypalEmail),
    sub: form.accountName || "PayPal Account",
    metadata: {
      accountName: form.accountName,
      paypalEmail: form.paypalEmail,
      billingAddress: form.billingAddress,
      city: form.city,
      state: form.state,
      country: form.country,
    },
    isDefault: Boolean(form.makeDefault),
  };
}

export function AddNewMethodView({ onCancel, onSuccess, loading }) {
  const [method, setMethod] = useState("Credit Card");
  const [form, setForm] = useState({
    cardholderName: "",
    cardNumber: "",
    expMonth: "",
    expYear: "",
    cvv: "",
    accountName: "",
    bankName: "",
    accountNumber: "",
    routingNumber: "",
    accountType: "Checking",
    paypalEmail: "",
    billingAddress: "",
    city: "",
    state: "",
    country: "",
    makeDefault: false,
  });

  const handleFormChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const renderForm = () => {
    switch (method) {
      case "Credit Card":
        return (
          <>
            <div className="grid grid-cols-1 gap-6">
              <FormInput label="Cardholder Name" placeholder="Enter cardholder name" value={form.cardholderName} onChange={v => handleFormChange("cardholderName", v)} />
              <div className="relative">
                <label className="text-[15px] font-medium text-[#374151] mb-2 block">Card Number</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-white border border-[#E2E8F0] rounded px-2 py-0.5 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-[#1A1F71]">VISA</span>
                  </div>
                  <input
                    value={form.cardNumber}
                    onChange={e => handleFormChange("cardNumber", e.target.value)}
                    className="w-full h-14 pl-16 pr-4 bg-white border border-[#E2E8F0] rounded-[12px] text-[15px] font-medium text-[#111827] focus:outline-none focus:border-[#001C34] transition-all"
                    placeholder="1234 5678 9101 1213"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6 mt-6">
              <FormSelect label="MM" options={["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"]} placeholder="MM" value={form.expMonth} onChange={v => handleFormChange("expMonth", v)} />
              <FormSelect label="YY" options={["24", "25", "26", "27", "28", "29", "30"]} placeholder="YY" value={form.expYear} onChange={v => handleFormChange("expYear", v)} />
              <FormInput label="CVV" placeholder="123" value={form.cvv} onChange={v => handleFormChange("cvv", v)} />
            </div>
          </>
        );
      case "Bank Transfer":
        return (
          <>
            <div className="grid grid-cols-1 gap-6">
              <FormInput label="Account Name" placeholder="Enter account name" value={form.accountName} onChange={v => handleFormChange("accountName", v)} />
              <FormInput label="Bank Name" placeholder="Enter the name of your bank" value={form.bankName} onChange={v => handleFormChange("bankName", v)} />
            </div>
            <div className="grid grid-cols-3 gap-6 mt-6">
              <FormInput label="Account Number" placeholder="1234 5678 9101 1213" value={form.accountNumber} onChange={v => handleFormChange("accountNumber", v)} />
              <FormInput label="Routing Number" placeholder="1234 5678 9101 1213" value={form.routingNumber} onChange={v => handleFormChange("routingNumber", v)} />
              <FormSelect label="Account Type" options={["Checking", "Savings"]} placeholder="Checking" value={form.accountType} onChange={v => handleFormChange("accountType", v)} />
            </div>
          </>
        );
      case "PayPal":
        return (
          <>
            <div className="grid grid-cols-1 gap-6">
              <FormInput label="Account Name" placeholder="Enter account name" value={form.accountName} onChange={v => handleFormChange("accountName", v)} />
              <div className="relative">
                <div className="flex flex-col gap-1">
                  <label className="text-[15px] font-medium text-[#374151] mb-2 block">PayPal Email Address</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      value={form.paypalEmail}
                      onChange={e => handleFormChange("paypalEmail", e.target.value)}
                      className="w-full h-14 pl-14 pr-4 bg-white border border-[#E2E8F0] rounded-[12px] text-[15px] font-medium text-[#111827] focus:outline-none focus:border-[#001C34] transition-all"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-[32px] border border-[#E2E8F0] p-10 min-h-[600px]">
      <div className="flex flex-col gap-1 mb-10">
        <h2 className="text-[24px] font-bold text-[#111827]">Add New Payment Method</h2>
        <p className="text-[#6B7280] font-medium text-[16px]">Add new method used for processing bookings</p>
      </div>

      <div className="flex flex-col gap-8 max-w-[1000px]">
        <div>
          <label className="text-[15px] font-medium text-[#374151] mb-2 block">Payment Method</label>
          <div className="relative">
            <select
              value={method}
              onChange={e => setMethod(e.target.value)}
              className="w-full h-14 px-6 bg-white border border-[#E2E8F0] rounded-[12px] text-[15px] font-medium text-[#111827] focus:outline-none focus:border-[#001C34] transition-all appearance-none"
            >
              <option>Credit Card</option>
              <option>Bank Transfer</option>
              <option>PayPal</option>
            </select>
            <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {renderForm()}

        <FormInput label="Billing Address" placeholder="Address here" value={form.billingAddress} onChange={v => handleFormChange("billingAddress", v)} />

        <div className="grid grid-cols-3 gap-6">
          <FormInput label="City" placeholder="Enter your city" value={form.city} onChange={v => handleFormChange("city", v)} />
          <FormInput label="State" placeholder="Enter your state" value={form.state} onChange={v => handleFormChange("state", v)} />
          <FormInput label="Country" placeholder="Enter your country" value={form.country} onChange={v => handleFormChange("country", v)} />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-[#374151] cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={form.makeDefault}
            onChange={e => handleFormChange("makeDefault", e.target.checked)}
            className="accent-[#001C34]"
          />
          Set as default method
        </label>

        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[20px] p-8 mt-4">
          <h3 className="text-[18px] font-bold text-[#111827] mb-2">Security</h3>
          <p className="text-[#6B7280] text-[15px] font-medium leading-relaxed">
            {method === "Credit Card"
              ? "Your payment information is encrypted and securely stored. We never store your CVV."
              : "We ensure that your payment details are encrypted and kept safe. Your bank information is only retained for the purpose of processing payments."}
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-6 mt-10 border-t border-[#E2E8F0]">
          <button
            onClick={onCancel}
            className="h-14 px-10 bg-white text-[#111827] rounded-full font-medium hover:bg-gray-50 transition-all border border-[#E2E8F0]"
          >
            Cancel
          </button>
          <button
            disabled={loading}
            onClick={() => onSuccess(buildPayoutMethodPayload(method, form))}
            className="h-14 px-10 bg-[#001C34] text-white rounded-full font-medium hover:bg-[#002a4d] transition-all shadow-md disabled:opacity-60"
          >
            Add {method === "Credit Card" ? "Card" : method === "Bank Transfer" ? "Bank Details" : "PayPal"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormInput({ label, placeholder, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="text-[15px] font-medium text-[#374151] mb-2 block">{label}</label>
      <input
        type={type}
        value={value || ""}
        onChange={e => onChange?.(e.target.value)}
        className="w-full h-14 px-6 bg-white border border-[#E2E8F0] rounded-[12px] text-[15px] font-medium text-[#111827] focus:outline-none focus:border-[#001C34] transition-all"
        placeholder={placeholder}
      />
    </div>
  );
}

function FormSelect({ label, options, placeholder, value, onChange }) {
  return (
    <div>
      <label className="text-[15px] font-medium text-[#374151] mb-2 block">{label}</label>
      <div className="relative">
        <select
          value={value || ""}
          onChange={e => onChange?.(e.target.value)}
          className="w-full h-14 px-6 bg-white border border-[#E2E8F0] rounded-[12px] text-[15px] font-medium text-[#111827] focus:outline-none focus:border-[#001C34] transition-all appearance-none"
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map(o => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

export function MethodSuccessModal({ isOpen, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onClose}
      size="lg"
      hideButtons
      classNames={{
        base: "bg-white rounded-[32px] p-10 max-w-[520px] overflow-visible",
        body: "p-0 overflow-visible",
      }}
    >
      <div className="relative flex flex-col items-center">
        <div className="w-32 h-32 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mb-8 pt-2">
          <div className="text-6xl">🎉</div>
        </div>

        <h2 className="text-[28px] font-bold text-[#111827] text-center leading-tight mb-10">Payment Method Successfully Added</h2>

        <button onClick={onClose} className="px-20 h-16 bg-[#001C34] text-white rounded-full text-[18px] font-medium hover:bg-[#002a4d] transition-all shadow-md">
          Thanks!
        </button>
      </div>
    </Modal>
  );
}

export function RequestPayoutView({ balance, methods = [], onCancel, onSuccess, loading }) {
  const { formatCurrency } = useCurrency();
  const [amount, setAmount] = useState("");
  const [selectedMethodId, setSelectedMethodId] = useState("");

  useEffect(() => {
    if (!methods.length) {
      setSelectedMethodId("");
      return;
    }

    const currentExists = methods.some(m => m._id === selectedMethodId);
    if (!currentExists) {
      const defaultMethod = methods.find(m => m.isDefault) || methods[0];
      setSelectedMethodId(defaultMethod?._id || "");
    }
  }, [methods, selectedMethodId]);

  const selectedMethod = useMemo(() => methods.find(m => m._id === selectedMethodId), [methods, selectedMethodId]);
  const numericAmount = Number(amount || 0);
  const canSubmit = numericAmount > 0 && numericAmount <= Number(balance || 0) && Boolean(selectedMethod);

  return (
    <div className="flex flex-col items-center pt-10">
      <div className="bg-white rounded-[32px] p-12 w-full max-w-[600px] shadow-sm border border-[#E2E8F0] flex flex-col gap-10">
        <h2 className="text-[24px] font-bold text-[#111827] text-center">Request Payout</h2>

        <div className="flex flex-col gap-8">
          <div>
            <label className="text-[17px] font-medium text-[#374151] mb-3 block">Request Amount</label>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-lg">$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full h-16 pl-12 pr-12 bg-white border border-[#E2E8F0] rounded-[14px] text-lg font-bold text-[#111827] focus:outline-none focus:border-[#001C34] transition-all"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-1 pointer-events-none">
                <ChevronDown size={14} className="text-gray-400" />
                <ChevronDown size={14} className="text-gray-400 rotate-180" />
              </div>
            </div>
            <p className="text-[14px] text-[#6B7280] font-medium mt-3">Available balance: {formatCurrency(balance)}</p>
          </div>

          <div>
            <label className="text-[17px] font-medium text-[#374151] mb-3 block">Payout Method</label>
            <div className="relative">
              <Landmark size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={selectedMethodId}
                onChange={e => setSelectedMethodId(e.target.value)}
                className="w-full h-16 pl-14 pr-12 bg-white border border-[#E2E8F0] rounded-[14px] text-lg font-medium text-[#111827] focus:outline-none focus:border-[#001C34] transition-all appearance-none"
              >
                {!methods.length ? <option value="">No payout method available</option> : null}
                {methods.map(method => (
                  <option key={method._id} value={method._id}>
                    {method.label || method.type}
                  </option>
                ))}
              </select>
              <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={onCancel} className="flex-1 h-16 rounded-full bg-[#EEF2F6] text-[#111827] font-medium text-lg hover:bg-gray-200 transition-colors">
            Cancel
          </button>
          <button
            disabled={!canSubmit || loading}
            onClick={() => onSuccess({ amount: numericAmount, payoutMethodId: selectedMethod?._id, payoutMethod: selectedMethod?.type })}
            className="flex-1 h-16 rounded-full bg-[#001C34] text-white font-medium text-lg hover:bg-[#002a4d] transition-colors disabled:opacity-60"
          >
            Request Payout
          </button>
        </div>
      </div>
    </div>
  );
}

export function PayoutSuccessView({ amount, requestId, onClose, onNewRequest }) {
  return (
    <div className="flex flex-col items-center pt-8">
      <div className="bg-white rounded-[32px] p-12 w-full max-w-[600px] shadow-sm border border-[#E2E8F0] flex flex-col items-center gap-10">
        <div className="w-24 h-24 rounded-full bg-[#F0FDF4] border-[6px] border-[#BBF7D0] flex items-center justify-center">
          <Check size={48} className="text-[#22C55E]" />
        </div>

        <div className="text-center">
          <h2 className="text-[24px] font-bold text-[#111827] mb-4 leading-tight">
            A payout request for ${amount} has
            <br />
            been submitted.
          </h2>
          <p className="text-[#6B7280] text-md font-medium">
            Your payout request have been sent successful. You
            <br />
            will be notified soon of your request status.
          </p>
        </div>

        <div className="w-full bg-[#F9FAFB] rounded-2xl p-6 flex justify-between items-center">
          <span className="text-[#6B7280] font-[16px]">Request ID:</span>
          <span className="text-[#111827] font-bold text-[16px]">{requestId}</span>
        </div>

        <div className="w-full">
          <button onClick={onClose} className="w-full h-16 rounded-full bg-[#001C34] text-white font-medium text-lg hover:bg-[#002a4d] transition-all shadow-md">
            Thanks!
          </button>
        </div>
      </div>
    </div>
  );
}

export function WithdrawalMethodsView({ methods = [], onAddNew, onSetDefault, onDelete, loading }) {
  return (
    <div className="bg-white rounded-[32px] border border-[#E2E8F0] p-10 min-h-[600px]">
      <div className="flex items-center justify-between mb-10">
        <div className="flex flex-col gap-1">
          <h2 className="text-[24px] font-bold text-[#111827]">Withdrawal Methods</h2>
          <p className="text-[#6B7280] font-medium text-[16px]">Add new method used for processing bookings</p>
        </div>
        <button onClick={onAddNew} className="h-14 px-8 bg-[#001C34] text-white rounded-full font-medium flex items-center gap-3 hover:bg-[#002a4d] transition-all">
          <Plus size={20} /> New Method
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="h-28 rounded-[20px] bg-gray-100 animate-pulse" />)
        ) : !methods.length ? (
          <p className="text-gray-500 text-center py-10">No withdrawal methods yet.</p>
        ) : (
          methods.map(m => (
            <div key={m._id} className="bg-white border border-[#E2E8F0] rounded-[20px] p-8 flex items-center justify-between group hover:border-[#CBD5E1] transition-all">
              <div className="flex items-center gap-8">
                <div className={`w-6 h-6 rounded-md flex items-center justify-center border-2 ${m.isDefault ? "bg-[#4CAF50] border-[#4CAF50]" : "border-gray-200 bg-white"}`}>
                  {m.isDefault && <Check size={14} className="text-white" strokeWidth={4} />}
                </div>
                <div className="w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center border border-[#E2E8F0]">
                  {m.type === "BANK_TRANSFER" && <Landmark size={24} className="text-[#001C34]" />}
                  {m.type === "CARD" && <CreditCardIcon />}
                  {m.type === "PAYPAL" && <PayPalIcon />}
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-[#111827]">{m.detail || m.label || m.type}</span>
                    {m.isDefault && <span className="bg-[#F3F4F6] text-[#6B7280] text-[12px] font-bold px-3 py-1 rounded-full italic">Default</span>}
                  </div>
                  <span className="text-[#6B7280] font-medium text-[14px]">{m.sub || m.label || m.type}</span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                {!m.isDefault && (
                  <button
                    onClick={() => onSetDefault(m._id)}
                    className="h-12 px-8 border border-[#E2E8F0] rounded-full text-[15px] font-medium text-[#111827] hover:bg-gray-50 transition-all"
                  >
                    Set as Default
                  </button>
                )}
                <button onClick={() => onDelete(m._id)} className="p-3 text-[#FCA5A5] hover:text-red-500 transition-colors">
                  <Trash2 size={24} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function PayoutHistoryView({ items }) {
  return (
    <div className="bg-white rounded-[32px] border border-[#E2E8F0] p-8 min-h-[600px]">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-[24px] font-bold text-[#111827]">Transaction History</h2>
        <button className="h-14 px-8 bg-[#001C34] text-white rounded-full font-medium flex items-center gap-3 hover:bg-[#002a4d] transition-all">
          <Download size={20} /> Export Data
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="search"
            className="w-full h-14 pl-14 pr-4 bg-white border border-[#E2E8F0] rounded-[14px] text-[15px] font-medium focus:outline-none focus:border-[#001C34] transition-all"
          />
        </div>
        <div className="flex gap-4">
          <FilterDropdown label="All Methods" options={["Bank Transfer", "PayPal", "Card"]} />
          <FilterDropdown label="All status" options={["Completed", "Pending", "Failed", "Processing", "Rejected"]} />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {items.length === 0 ? <p className="text-gray-500 text-center py-10">No payout history.</p> : items.map(it => <CustomPayoutRow key={it._id} payout={it} />)}
      </div>
    </div>
  );
}

function FilterDropdown({ label, options }) {
  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <button className="h-14 px-8 bg-white border border-[#E2E8F0] rounded-[14px] flex items-center gap-3 text-[15px] font-medium text-[#374151] hover:bg-gray-50 transition-all">
          <Filter size={18} className="text-gray-400" />
          {label}
          <ChevronDown size={18} className="text-gray-400" />
        </button>
      </DropdownTrigger>
      <DropdownMenu className="bg-white border border-[#E2E8F0] rounded-xl shadow-xl">
        {options.map(o => (
          <DropdownItem key={o} className="h-12 font-medium">
            {o}
          </DropdownItem>
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}

function PayPalIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M7 21L10 3H17.5C19 3 20 4 20 5.5C20 7 19 8 17.5 8H14L13 14H16.5C18 14 19 15 19 16.5C19 18 18 19 16.5 19H10L9 25" stroke="#003087" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CreditCardIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M11.6667 9.38883H12.3333V9.38883C12.7015 9.38883 13 9.68731 13 10.0555V10.7222V10.7222C13 11.0904 12.7015 11.3888 12.3333 11.3888H11.6667H11.6667C11.2985 11.3888 11 11.0904 11 10.7222V10.0555C11 9.68731 11.2985 9.38883 11.6667 9.38883V9.38883Z" fill="#F4262F" />
      <path d="M12.3333 9.38892C12.7015 9.38892 13 9.6874 13 10.0556V10.7223C13 11.0904 12.7015 11.3889 12.3333 11.3889V9.38892Z" fill="#F4262F" />
      <path d="M12.3333 9.38892C11.9651 9.38892 11.6666 9.6874 11.6666 10.0556V10.7223C11.6666 11.0904 11.9651 11.3889 12.3333 11.3889V9.38892Z" fill="#F6A035" />
      <path fillRule="evenodd" clipRule="evenodd" d="M3 7C3 5.34315 4.34315 4 6 4H18C19.6569 4 21 5.34315 21 7V17C21 18.6569 19.6569 20 18 20H6C4.34315 20 3 18.6569 3 17V7ZM6 5.5C5.17157 5.5 4.5 6.17157 4.5 7V8.5H19.5V7C19.5 6.17157 18.8284 5.5 18 5.5H6ZM19.5 10H4.5V17C4.5 17.8284 5.17157 18.5 6 18.5H18C18.8284 18.5 19.5 17.8284 19.5 17V10Z" fill="#111827" />
    </svg>
  );
}
