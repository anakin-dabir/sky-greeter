import { Flag, MinusCircle, Trash2 } from "lucide-react";
import { useFlagCustomerAccountMutation, useRemoveCustomerAccountMutation, useSuspendCustomerAccountMutation } from "@ui/api";
import { useNavigate } from "react-router";

export function AdminActions({ customerId }) {
  const navigate = useNavigate();
  const [flagCustomerAccount, { isLoading: isFlagging }] = useFlagCustomerAccountMutation();
  const [suspendCustomerAccount, { isLoading: isSuspending }] = useSuspendCustomerAccountMutation();
  const [removeCustomerAccount, { isLoading: isRemoving }] = useRemoveCustomerAccountMutation();

  const isBusy = isFlagging || isSuspending || isRemoving;

  async function onFlag() {
    if (!customerId || isBusy) return;
    const reason = window.prompt("Optional reason for flagging this account:") || "";
    try {
      await flagCustomerAccount({ userId: customerId, reason }).unwrap();
      window.alert("Customer account flagged");
    } catch (error) {
      window.alert(error?.data?.message || "Failed to flag account");
    }
  }

  async function onSuspend() {
    if (!customerId || isBusy) return;
    const reason = window.prompt("Optional reason for suspending this account:") || "";
    try {
      await suspendCustomerAccount({ userId: customerId, reason }).unwrap();
      window.alert("Customer account suspended");
    } catch (error) {
      window.alert(error?.data?.message || "Failed to suspend account");
    }
  }

  async function onRemove() {
    if (!customerId || isBusy) return;
    const confirmed = window.confirm("Remove this customer account permanently?");
    if (!confirmed) return;
    try {
      await removeCustomerAccount({ userId: customerId }).unwrap();
      window.alert("Customer removed");
      navigate("/customers");
    } catch (error) {
      window.alert(error?.data?.message || "Failed to remove customer");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="bg-white rounded-[32px] border border-gray-100 p-10 shadow-sm flex flex-col gap-8">
        <h3 className="text-[24px] font-bold text-[#111827]">Admin Actions</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={onFlag}
            disabled={isBusy}
            className="flex items-center gap-4 border border-yellow-200 rounded-[12px] p-5 hover:bg-yellow-50 transition-all text-[15px] font-bold text-yellow-600 disabled:opacity-60"
          >
            <Flag size={20} />
            Flag Account
          </button>

          <button
            onClick={onSuspend}
            disabled={isBusy}
            className="flex items-center gap-4 border border-red-200 rounded-[12px] p-5 hover:bg-red-50 transition-all text-[15px] font-bold text-red-600 disabled:opacity-60"
          >
            <MinusCircle size={20} />
            Suspend Account
          </button>
        </div>
      </div>

      <div className="bg-red-50/50 rounded-[32px] border border-red-100 p-10 shadow-sm flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h3 className="text-[24px] font-bold text-[#111827]">Danger Zone</h3>
          <p className="text-[#6B7280] text-[15px]">Once you remove this account, there is no going back. Please be certain.</p>
        </div>

        <button
          onClick={onRemove}
          disabled={isBusy}
          className="w-full h-14 rounded-full bg-red-600 text-white font-bold text-[16px] hover:bg-red-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-red-200 disabled:opacity-60"
        >
          <Trash2 size={20} />
          {isRemoving ? "Removing..." : "Remove User"}
        </button>
      </div>
    </div>
  );
}
