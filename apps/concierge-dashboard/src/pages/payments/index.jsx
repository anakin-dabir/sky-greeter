import { RootContainer } from "@ui/components";
import {
  useCreatePayoutMethodMutation,
  useCreatePayoutRequestMutation,
  useDeletePayoutMethodMutation,
  useGetPayoutMethodsQuery,
  useGetPayoutRequestsQuery,
  useGetWalletQuery,
  useSetDefaultPayoutMethodMutation,
} from "@ui/api";
import { PaymentKPIs } from "./components/PaymentKPIs";
import { useDisclosure } from "@ui/hooks";
import { useState, useMemo } from "react";
import { CustomPayoutRow } from "./components/CustomPayoutRow";
import { RequestPayoutView, PayoutSuccessView, WithdrawalMethodsView, PayoutHistoryView, AddNewMethodView, MethodSuccessModal } from "./components/PayoutViews";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useDayjs } from "@ui/lib";
import { callApi } from "@ui/utils";

const formatPayoutMethod = method => method?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "N/A";
const formatStatus = s => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1).toLowerCase() : "N/A");

function mapPayoutToRow(payout, dayjstz) {
  const createdAt = payout?.createdAt ? dayjstz(payout.createdAt) : null;
  const amount = Number(payout?.amount || 0);
  const feeRaw = payout?.fee ?? payout?.processingFee ?? payout?.charges?.fee;
  const fee = feeRaw === undefined || feeRaw === null ? null : Number(feeRaw);
  const netAmountRaw = payout?.netAmount ?? payout?.amountAfterFee;
  const netAmount = netAmountRaw === undefined || netAmountRaw === null ? (fee === null ? null : amount - fee) : Number(netAmountRaw);

  return {
    ...payout,
    status: formatStatus(payout?.status),
    payoutMethod: formatPayoutMethod(payout?.payoutMethod),
    paymentId: payout?._id ? `PAY-${String(payout._id).slice(-8).toUpperCase()}` : "PAY-N/A",
    date: createdAt?.format("YYYY-MM-DD") || "-",
    time: createdAt?.format("h:mm A") || "-",
    fee,
    netAmount,
  };
}

function mapMethodRow(method) {
  return {
    ...method,
    label: method?.label || formatPayoutMethod(method?.type),
    detail: method?.detail || "-",
    sub: method?.sub || "-",
    type: String(method?.type || "").toUpperCase(),
    isDefault: Boolean(method?.isDefault),
  };
}

export function PaymentsPage() {
  const [view, setView] = useState("overview");
  const [lastPayout, setLastPayout] = useState(null);
  const { dayjstz } = useDayjs();

  const { data: walletData, isLoading: walletLoading } = useGetWalletQuery();
  const { data: payoutsData, isLoading: payoutsLoading } = useGetPayoutRequestsQuery({ limit: 50 });
  const { data: payoutMethodsData, isLoading: payoutMethodsLoading } = useGetPayoutMethodsQuery();

  const [createPayoutRequest, { isLoading: requestPayoutLoading }] = useCreatePayoutRequestMutation();
  const [createPayoutMethod, { isLoading: createPayoutMethodLoading }] = useCreatePayoutMethodMutation();
  const [setDefaultPayoutMethod, { isLoading: setDefaultMethodLoading }] = useSetDefaultPayoutMethodMutation();
  const [deletePayoutMethod, { isLoading: deletePayoutMethodLoading }] = useDeletePayoutMethodMutation();

  const { isOpen: isSuccessOpen, onOpen: onSuccessOpen, onOpenChange: onSuccessOpenChange } = useDisclosure();

  const balance = walletData?.data?.balance ?? 0;
  const payoutRows = useMemo(() => (payoutsData?.data || []).map(p => mapPayoutToRow(p, dayjstz)), [payoutsData?.data, dayjstz]);
  const payoutMethods = useMemo(() => (payoutMethodsData?.data || []).map(mapMethodRow), [payoutMethodsData?.data]);

  const handleCreateMethod = async payload => {
    await callApi(
      createPayoutMethod,
      payload,
      { serverSuccess: true, serverError: true },
      () => {
        onSuccessOpen();
        setView("withdrawal_method");
      }
    );
  };

  const handleSetDefaultMethod = async id => {
    await callApi(setDefaultPayoutMethod, { id }, { serverSuccess: true, serverError: true });
  };

  const handleDeleteMethod = async id => {
    await callApi(deletePayoutMethod, { id }, { serverSuccess: true, serverError: true });
  };

  const handleRequestPayout = async payload => {
    await callApi(
      createPayoutRequest,
      payload,
      { serverSuccess: true, serverError: true },
      data => {
        setLastPayout(mapPayoutToRow(data, dayjstz));
        setView("success");
      }
    );
  };

  const renderHeader = () => {
    switch (view) {
      case "overview":
        return (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div className="flex flex-col gap-1">
              <h1 className="text-[32px] font-bold text-[#111827]">Payment</h1>
              <p className="text-[#6B7280] font-medium text-[16px]">Manage your personal information and track your performance.</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setView("withdrawal_method")}
                className="h-14 px-8 border border-gray-100 bg-white rounded-full text-[#344256] font-medium hover:bg-gray-50 transition-all shadow-sm"
              >
                Withdrawal Method
              </button>
              <button
                onClick={() => setView("request_payout")}
                className="h-14 px-8 bg-[#001C34] text-white rounded-full font-medium hover:bg-[#002a4d] transition-all shadow-md"
              >
                Request Payout
              </button>
            </div>
          </div>
        );
      case "request_payout":
      case "success":
        return (
          <div className="flex flex-col gap-6 mb-10">
            <div className="flex items-center gap-4 text-[#6B7280] font-bold">
              <button onClick={() => setView("overview")} className="flex items-center gap-2 bg-white border border-gray-100 rounded-[10px] px-4 py-2 hover:bg-gray-50">
                <ArrowLeft size={20} /> Back
              </button>
              <div className="flex items-center gap-2 text-[24px]">
                <span className="text-[#111827]">Payout</span>
                <ChevronRight size={24} className="text-gray-300" />
                <span className="text-[#3B82F6]">Request Payout</span>
              </div>
            </div>
            <p className="text-[#6B7280] font-medium text-[16px]">Manage your earnings and payout preferences.</p>
          </div>
        );
      case "withdrawal_method":
      case "add_method":
        return (
          <div className="flex flex-col gap-6 mb-10">
            <div className="flex items-center gap-4 text-[#6B7280] font-bold">
              <button
                onClick={() => setView(view === "add_method" ? "withdrawal_method" : "overview")}
                className="flex items-center gap-2 bg-white border border-gray-100 rounded-[10px] px-4 py-2 hover:bg-gray-50"
              >
                <ArrowLeft size={20} /> Back
              </button>
              <div className="flex items-center gap-2 text-[24px]">
                <span className="text-[#111827]">Withdrawal</span>
                <ChevronRight size={24} className="text-gray-300" />
                <span className="text-[#3B82F6]">Add Withdrawal Method</span>
              </div>
            </div>
            <p className="text-[#6B7280] font-medium text-[16px]">Review and manage your withdrawals</p>
          </div>
        );
      case "payout_history":
        return (
          <div className="flex flex-col gap-6 mb-10">
            <div className="flex items-center gap-4 text-[#6B7280] font-bold">
              <button onClick={() => setView("overview")} className="flex items-center gap-2 bg-white border border-gray-100 rounded-[10px] px-4 py-2 hover:bg-gray-50">
                <ArrowLeft size={20} /> Back
              </button>
              <div className="flex items-center gap-2 text-[24px]">
                <span className="text-[#111827]">Payout</span>
                <ChevronRight size={24} className="text-gray-300" />
                <span className="text-[#3B82F6]">Payout History</span>
              </div>
            </div>
            <p className="text-[#6B7280] font-medium text-[16px]">View and manage your payout history and transaction records.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <RootContainer className="min-h-screen">
      <div className="">
        {renderHeader()}

        {view === "overview" && (
          <>
            <PaymentKPIs wallet={walletData?.data || {}} loading={walletLoading} />

            <div className="bg-white rounded-[32px] border border-gray-100 p-8 min-h-[500px]">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-[24px] font-bold text-[#111827]">Recent Payout Request</h2>
                <button
                  onClick={() => setView("payout_history")}
                  className="h-14 px-8 bg-[#F3F4F6] text-[#344256] rounded-full font-medium flex items-center gap-3 hover:bg-gray-200 transition-all"
                >
                  View Payouts <ChevronRight size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                {payoutsLoading ? (
                  [1, 2, 3].map(i => <div key={i} className="h-24 rounded-[24px] bg-gray-100 animate-pulse" />)
                ) : payoutRows.length === 0 ? (
                  <p className="text-gray-500 text-center py-10">No payout requests yet.</p>
                ) : (
                  payoutRows.slice(0, 4).map(tx => <CustomPayoutRow key={tx._id} payout={tx} />)
                )}
              </div>
            </div>
          </>
        )}

        {view === "request_payout" && (
          <RequestPayoutView
            balance={balance}
            methods={payoutMethods}
            loading={requestPayoutLoading}
            onCancel={() => setView("overview")}
            onSuccess={handleRequestPayout}
          />
        )}

        {view === "success" && (
          <PayoutSuccessView
            amount={lastPayout?.amount ?? payoutRows[0]?.amount ?? "-"}
            requestId={lastPayout?.paymentId || payoutRows[0]?.paymentId || "PAY-N/A"}
            onClose={() => setView("overview")}
            onNewRequest={() => setView("request_payout")}
          />
        )}

        {view === "withdrawal_method" && (
          <WithdrawalMethodsView
            methods={payoutMethods}
            loading={payoutMethodsLoading || setDefaultMethodLoading || deletePayoutMethodLoading}
            onAddNew={() => setView("add_method")}
            onSetDefault={handleSetDefaultMethod}
            onDelete={handleDeleteMethod}
          />
        )}

        {view === "add_method" && <AddNewMethodView onCancel={() => setView("withdrawal_method")} onSuccess={handleCreateMethod} loading={createPayoutMethodLoading} />}

        {view === "payout_history" && <PayoutHistoryView items={payoutRows} />}

        <MethodSuccessModal isOpen={isSuccessOpen} onClose={() => onSuccessOpenChange(false)} />
      </div>
    </RootContainer>
  );
}
