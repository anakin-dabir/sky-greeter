import { Wallet } from "lucide-react";
import { useCurrency } from "@ui/hooks";

export function PaymentKPIs({ wallet = {}, loading }) {
  const { formatCurrency } = useCurrency();
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <StatCard
        label="Total Earnings"
        value={formatCurrency(wallet.totalEarnings ?? 0)}
        subtext="All time earnings"
        icon={<DollarIcon />}
        loading={loading}
      />
      <StatCard
        label="Available Balance"
        value={formatCurrency(wallet.balance ?? 0)}
        subtext="Ready for withdrawal"
        icon={<WalletIcon />}
        loading={loading}
      />
      <StatCard
        label="Total withdrawal"
        value={formatCurrency(wallet.totalWithdrawal ?? 0)}
        subtext="Successfully withdrawn"
        icon={<CheckIcon />}
        loading={loading}
      />
    </div>
  );
}

function StatCard({ label, value, subtext, icon, loading }) {
  return (
    <div className="bg-white p-8 rounded-[24px] border border-[#E2E8F0] shadow-sm flex items-start justify-between min-h-[140px]">
      <div className="flex flex-col gap-1">
        <p className="text-[14px] font-medium text-[#6B7280]">{label}</p>
        {loading ? (
          <div className="h-10 w-32 bg-gray-100 rounded-lg animate-pulse" />
        ) : (
          <p className="text-[32px] font-bold text-[#111827]">{value}</p>
        )}
        <p className="text-[12px] font-medium text-[#9CA3AF] mt-1">{subtext}</p>
      </div>
      <div className="mt-1">{icon}</div>
    </div>
  );
}

const DollarIcon = () => (
  <div className="w-6 h-6 flex items-center justify-center text-[#F59E0B]">
    <span className="text-xl font-bold">$</span>
  </div>
);

const WalletIcon = () => (
  <Wallet size={20} className="text-[#3B82F6]" />
);

const CheckIcon = () => (
  <div className="w-5 h-5 rounded-full border-2 border-[#10B981] flex items-center justify-center">
    <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 4L3.5 6.5L9 1" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);
