import { RootContainer, Container, MainHeadingAndCTA } from "@ui/components";
import { useState, useMemo } from "react";
import { useDisclosure } from "@ui/hooks";
import {
  useGetBookingsQuery,
  useGetAllPricingQuery,
  useUpdatePricingMutation,
  useDeletePricingMutation,
  useGetAdminPaymentTransactionsQuery,
  useGetAdminRevenueStatsQuery,
  useGetPayoutRequestsQuery,
  usePayoutRequestActionMutation,
  useUpdateBookingPaymentStatusMutation,
} from "@ui/api";
import { callApi } from "@ui/utils";
import { useDayjs } from "@ui/lib";
import { useCurrency } from "@ui/hooks";
import { DATE_FORMATS } from "@config";
import { Search, ChevronDown, Filter, TrendingUp, PieChart, BarChart2, DollarSign } from "lucide-react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { ServicePricingCard } from "./components/ServicePricingCard";
import { PricingEditModal } from "./components/PricingEditModal";
import { SuccessModal, PauseModal, DeleteModal, PaymentProcessConfirmationModal } from "./components/PaymentModals";
import { PaymentRow } from "./components/PaymentRow";
import { PaymentDetailsModal } from "./components/PaymentDetails";
import { AirportTiersTable } from "./components/AirportTiersTable";
import { BasePackagesGrid } from "./components/BasePackagesGrid";
import { AddOnsTable } from "./components/AddOnsTable";
import { DynamicRulesGrid } from "./components/DynamicRulesGrid";
import { CancellationPolicyGrid } from "./components/CancellationPolicyGrid";
import { ConciergePackagePayouts } from "./components/ConciergePackagePayouts";
import { ConciergeAddOnPayouts } from "./components/ConciergeAddOnPayouts";
import { ConciergeBonusesAdjustments } from "./components/ConciergeBonusesAdjustments";
import { ConciergeTransactionRow } from "./components/ConciergeTransactionRow";
import { ClientTransactionRow } from "./components/ClientTransactionRow";

const PRICING_TYPE_LABELS = {
  RESERVATION: "Per / Reservation",
  HOURS: "Per / Hours",
  FLAT_RATE: "Flat Rate",
  ROUND_TRIP: "Round Trip",
};

const formatStatus = (status = "") => {
  const s = String(status).toUpperCase();
  if (s === "ACTIVE") return "Active";
  if (s === "INACTIVE") return "Paused";
  if (s === "PENDING") return "Pending";
  if (s === "COMPLETED") return "Completed";
  if (s === "FAILED") return "Failed";
  if (s === "REJECTED") return "Rejected";
  if (s === "APPROVED") return "Approved";
  if (s === "CANCELED") return "Canceled";
  return status || "Unknown";
};

const formatMethod = (method) => method?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "N/A";

const mapPricingToService = (pricing) => ({
  id: pricing._id,
  name: pricing.tag,
  description: pricing.description,
  features: pricing.features || [],
  totalTimeBooked: (pricing.totalTimeBooked ?? 0).toLocaleString(),
  pricingType: PRICING_TYPE_LABELS[pricing.pricingType] || pricing.pricingType,
  rawPricingType: pricing.pricingType,
  amount: pricing.account,
  currency: pricing.currency || "USD",
  totalRevenue: pricing.totalRevenue ?? 0,
  status: formatStatus(pricing.status),
  image: null,
  isPriority: pricing.isPriority,
});

const mapBookingToTransaction = (booking, dayjstz) => ({
  kind: "booking",
  id: booking.bookingId,
  paymentId: booking.payment?.id || booking.bookingId,
  status: formatStatus(booking.payment?.status || "PENDING"),
  user: {
    firstName: booking.passenger?.firstName || booking.user?.firstName || "",
    lastName: booking.passenger?.lastName || booking.user?.lastName || "",
    name: `${booking.passenger?.firstName || booking.user?.firstName || ""} ${booking.passenger?.lastName || booking.user?.lastName || ""}`.trim() || "N/A",
    reference: booking.bookingId,
    role: "Client",
    img_url: booking.user?.img_url || null,
    email: booking.passenger?.email || booking.user?.email || "",
    phoneNo: booking.passenger?.phoneNo || booking.user?.phoneNo || "",
  },
  amount: Number(booking.payment?.amountPaid?.amount || booking.price?.basePrice || 0),
  method: formatMethod(booking.payment?.method || booking.payment?.provider || booking.payment?.gateway || booking.payment?.channel),
  date: booking.createdAt ? dayjstz(booking.createdAt).format(DATE_FORMATS.DATE_TIME) : "N/A",
  description: booking.payment?.note || booking.serviceType || "-",
  bookingId: booking.bookingId,
  bookingDbId: booking._id,
  serviceType: booking.serviceType,
  flightNumber: booking.flight?.flightNo,
  currency: booking.payment?.amountPaid?.currency || booking.price?.currency || "USD",
  createdAt: booking.createdAt || null,
  transactionId: booking.payment?.id || "",
  paymentNote: booking.payment?.note || "",
});

const mapPayoutToTransaction = (payout, dayjstz) => ({
  kind: "payout",
  id: payout._id,
  paymentId: payout.payoutCode || payout._id || "N/A",
  status: formatStatus(payout.status),
  user: {
    firstName: payout.user?.firstName || "",
    lastName: payout.user?.lastName || "",
    name: `${payout.user?.firstName || ""} ${payout.user?.lastName || ""}`.trim() || "N/A",
    reference: payout.serviceDetails || payout.payoutCode || payout._id || "N/A",
    role: "Concierge",
    img_url: payout.user?.img_url || null,
    email: payout.user?.email || "",
    phoneNo: payout.user?.phoneNo || "",
  },
  amount: Number(payout.amount || 0),
  method: formatMethod(payout.payoutMethod),
  date: payout.createdAt ? dayjstz(payout.createdAt).format(DATE_FORMATS.DATE_TIME) : "N/A",
  description: payout.notes || payout.serviceDetails || "Payout Request",
  bookingId: payout.bookingId || payout.serviceDetails || "-",
  serviceType: payout.serviceDetails || "-",
  flightNumber: "-",
  currency: payout.currency || "USD",
  createdAt: payout.createdAt || null,
  payoutId: payout._id,
  transactionId: "",
});

const TABS = ["Service Payment Settings", "Clients Payment", "Concierge Payment Request"];
const PRICING_SUB_TABS = ["All Service", "Airport Tiers", "Base Packages", "Add-Ons", "Dynamic Rules", "Cancellation Fee Policy"];
const CONCIERGE_SUB_TABS = ["Transactions", "Package Payouts", "Add-On Payouts", "Bonuses & Adjustments"];

const DUMMY_DATA = {
  pricing: [
    { _id: "p1", tag: "Arrival Meet & Greet", description: "Standard arrival service", features: ["Fast track", "Porter service"], totalTimeBooked: 1250, pricingType: "RESERVATION", account: 150, currency: "USD", totalRevenue: 187500, status: "ACTIVE" },
    { _id: "p2", tag: "Departure Meet & Greet", description: "Standard departure service", features: ["Lounge access", "Security fast-track"], totalTimeBooked: 980, pricingType: "RESERVATION", account: 120, currency: "USD", totalRevenue: 117600, status: "ACTIVE" },
    { _id: "p3", tag: "Priority Concierge", description: "Premium dedicated concierge", features: ["Personal assistant", "Limousine transfer"], totalTimeBooked: 450, pricingType: "HOURS", account: 85, currency: "USD", totalRevenue: 38250, status: "ACTIVE" },
    { _id: "p4", tag: "Corporate Package", description: "Full corporate travel support", features: ["Monthly billing", "Group discounts"], totalTimeBooked: 210, pricingType: "RESERVATION", account: 500, currency: "USD", totalRevenue: 105000, status: "INACTIVE" },
  ],
  bookings: [
    { _id: "b1", bookingId: "WG2026-GFDHSJD", user: { firstName: "John", lastName: "Doe", email: "john@example.com" }, passenger: { firstName: "Jane", lastName: "Smith" }, payment: { id: "TXN12345", status: "COMPLETED", amountPaid: { amount: 150, currency: "USD" }, method: "CREDIT_CARD", note: "Arrival service" }, createdAt: new Date().toISOString(), serviceType: "Arrival Meet & Greet", flight: { flightNo: "BA123" } },
    { _id: "b2", bookingId: "WG2026-XYZ987", user: { firstName: "Alice", lastName: "Johnson", email: "alice@example.com" }, payment: { id: "TXN67890", status: "PENDING", amountPaid: { amount: 120, currency: "USD" }, method: "PAYPAL", note: "Departure service" }, createdAt: new Date().toISOString(), serviceType: "Departure Meet & Greet", flight: { flightNo: "AF456" } },
    { _id: "b3", bookingId: "WG2026-ABC456", user: { firstName: "Bob", lastName: "Wilson", email: "bob@example.com" }, payment: { id: "TXN11223", status: "FAILED", amountPaid: { amount: 85, currency: "USD" }, method: "APPLE_PAY", note: "Hourly service" }, createdAt: new Date().toISOString(), serviceType: "Priority Concierge", flight: { flightNo: "QR789" } },
  ],
  payouts: [
    { _id: "po1", user: { firstName: "Michael", lastName: "Angelo", email: "michael@concierge.com", img_url: null }, status: "PENDING", amount: 450, payoutMethod: "BANK_TRANSFER", notes: "Completed 5 assignments", serviceDetails: "WG2026-MULTIPLE", createdAt: new Date().toISOString(), currency: "USD" },
    { _id: "po2", user: { firstName: "Sarah", lastName: "Connor", email: "sarah@concierge.com", img_url: null }, status: "APPROVED", amount: 200, payoutMethod: "PAYPAL", notes: "Single mission reward", serviceDetails: "WG2026-GFDHSJD", createdAt: new Date().toISOString(), currency: "USD" },
    { _id: "po3", user: { firstName: "James", lastName: "Bond", email: "007@concierge.com", img_url: null }, status: "COMPLETED", amount: 1200, payoutMethod: "WIRE_TRANSFER", notes: "Monthly payout", serviceDetails: "MONTHLY-PAY", createdAt: new Date().toISOString(), currency: "USD" },
  ]
};

export function PaymentsPage() {
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All status");
  const [activeService, setActiveService] = useState(null);
  const [activePayment, setActivePayment] = useState(null);
  const [activePricingSubTab, setActivePricingSubTab] = useState(PRICING_SUB_TABS[0]);
  const [activeConciergeSubTab, setActiveConciergeSubTab] = useState(CONCIERGE_SUB_TABS[0]);

  const { dayjstz } = useDayjs();
  const { formatCurrency } = useCurrency();

  // Use real API endpoints
  const { data: pricingData, isLoading: pricingLoading } = useGetAllPricingQuery();
  const { data: bookingsData, isLoading: bookingsLoading, isFetching: bookingsFetching } = useGetAdminPaymentTransactionsQuery({ 
    page: 1, 
    limit: 200,
    status: statusFilter !== "All status" ? statusFilter : undefined,
    search: searchQuery?.trim() || undefined
  });
  const { data: payoutsData, isLoading: payoutsLoading, isFetching: payoutsFetching } = useGetPayoutRequestsQuery({ limit: 200 });
  const { data: revenueStatsData } = useGetAdminRevenueStatsQuery();

  const [payoutAction] = usePayoutRequestActionMutation();
  const [updatePricing] = useUpdatePricingMutation();
  const [deletePricing] = useDeletePricingMutation();
  const [updateBookingPaymentStatus] = useUpdateBookingPaymentStatusMutation();

  const pricingList = Array.isArray(pricingData?.data) ? pricingData.data : [];
  const bookingTransactionsList = Array.isArray(bookingsData?.data?.data) 
    ? bookingsData.data.data 
    : Array.isArray(bookingsData?.data) 
      ? bookingsData.data 
      : [];
  const payoutTransactionsList = Array.isArray(payoutsData?.data)
    ? payoutsData.data
    : Array.isArray(payoutsData?.data?.docs)
      ? payoutsData.data.docs
      : Array.isArray(payoutsData?.docs)
        ? payoutsData.docs
        : [];

  const services = useMemo(() => pricingList.map(mapPricingToService), [pricingList]);
  const clientTransactions = useMemo(() => bookingTransactionsList.map(item => mapBookingToTransaction(item, dayjstz)), [bookingTransactionsList, dayjstz]);
  const conciergeTransactions = useMemo(() => payoutTransactionsList.map(item => mapPayoutToTransaction(item, dayjstz)), [payoutTransactionsList, dayjstz]);

  const isClientTab = activeTab === TABS[1];
  const rawTransactions = isClientTab ? clientTransactions : conciergeTransactions;
  const transactionsLoading = isClientTab ? bookingsLoading || bookingsFetching : payoutsLoading || payoutsFetching;
  const transactionStatusOptions = useMemo(() => ["All status", ...Array.from(new Set(rawTransactions.map(tx => tx.status))).sort()], [rawTransactions]);

  const totalRevenue = useMemo(
    () => revenueStatsData?.data?.totalRevenue || 0,
    [revenueStatsData]
  );
  const pendingCount = useMemo(
    () =>
      [...clientTransactions, ...conciergeTransactions].filter(tx => {
        const s = String(tx.status || "").toUpperCase();
        return s === "PENDING";
      }).length,
    [clientTransactions, conciergeTransactions]
  );

  const totalPayouts = useMemo(
    () => conciergeTransactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
    [conciergeTransactions]
  );

  const addOnRevenue = revenueStatsData?.data?.addOnRevenue || 0;
  const platformFee = revenueStatsData?.data?.platformFee || 0;
  const netMargin = totalRevenue - totalPayouts;
  const totalTransactions = revenueStatsData?.data?.totalTransactions || 0;

  const { isOpen: isEditOpen, onOpen: onEditOpen, onOpenChange: onEditOpenChange } = useDisclosure();
  const { isOpen: isSuccessOpen, onOpen: onSuccessOpen, onOpenChange: onSuccessOpenChange } = useDisclosure();
  const { isOpen: isPauseOpen, onOpen: onPauseOpen, onOpenChange: onPauseOpenChange } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onOpenChange: onDeleteOpenChange } = useDisclosure();
  const { isOpen: isDetailsOpen, onOpen: onDetailsOpen, onOpenChange: onDetailsOpenChange } = useDisclosure();
  const { isOpen: isConfirmOpen, onOpen: onConfirmOpen, onOpenChange: onConfirmOpenChange } = useDisclosure();

  const handleEdit = (service) => {
    setActiveService(service);
    onEditOpen();
  };

  const handlePause = (service) => {
    setActiveService(service);
    onPauseOpen();
  };

  const handleDelete = (service) => {
    setActiveService(service);
    onDeleteOpen();
  };
  
  const handleTogglePriority = async (service, isPriority) => {
    await callApi(updatePricing, { id: service.id, isPriority }, { success: `Service ${isPriority ? 'set as priority' : 'priority removed'}`, serverError: true });
  };

  const handleViewDetails = (payment) => {
    setActivePayment(payment);
    onDetailsOpen();
  };

  const handleUpdateSuccess = async (updatedFields) => {
    await callApi(updatePricing, { id: activeService.id, ...updatedFields }, { success: "Service details updated", serverError: true }, () => {
      onEditOpenChange(false);
      onSuccessOpen();
    });
  };

  const handlePauseConfirm = async () => {
    const newStatus = activeService.status === "Paused" ? "ACTIVE" : "INACTIVE";
    await callApi(updatePricing, { id: activeService.id, status: newStatus }, { success: `Service ${newStatus === "ACTIVE" ? "activated" : "paused"}`, serverError: true }, () =>
      onPauseOpenChange(false)
    );
  };

  const handleDeleteConfirm = async () => {
    await callApi(deletePricing, activeService.id, { success: "Service deleted", serverError: true }, () => onDeleteOpenChange(false));
  };

  const handleApprove = async (payment = activePayment) => {
    if (!payment) return;
    if (payment.kind === "booking") {
      await callApi(
        updateBookingPaymentStatus,
        { bookingId: payment.bookingDbId, status: "COMPLETED" },
        { serverSuccess: true, serverError: true },
        () => onDetailsOpenChange(false)
      );
      return;
    }
    await callApi(
      payoutAction,
      { payoutId: payment.payoutId, action: "accept" },
      { serverSuccess: true, serverError: true },
      () => onDetailsOpenChange(false)
    );
  };

  const handleReject = async (payment = activePayment) => {
    if (!payment) return;
    if (payment.kind === "booking") {
      await callApi(
        updateBookingPaymentStatus,
        { bookingId: payment.bookingDbId, status: "FAILED" },
        { serverSuccess: true, serverError: true },
        () => onDetailsOpenChange(false)
      );
      return;
    }
    await callApi(
      payoutAction,
      { payoutId: payment.payoutId, action: "reject" },
      { serverSuccess: true, serverError: true },
      () => onDetailsOpenChange(false)
    );
  };

  const handleMarkAsPaid = async () => {
    if (!activePayment) return;
    if (activePayment.kind === "booking") {
      await callApi(
        updateBookingPaymentStatus,
        { bookingId: activePayment.bookingDbId, status: "COMPLETED" },
        { serverSuccess: true, serverError: true },
        () => onConfirmOpenChange(false)
      );
      return;
    }
    await callApi(payoutAction, { payoutId: activePayment.payoutId, action: "accept" }, { serverSuccess: true, serverError: true }, () => onConfirmOpenChange(false));
  };

  const filteredServices = useMemo(
    () =>
      services.filter(service => {
        const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "All status" || service.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [services, searchQuery, statusFilter]
  );

  const filteredTransactions = useMemo(
    () =>
      rawTransactions.filter(tx => {
        const q = searchQuery.toLowerCase();
        const matchesSearch = tx.user.name.toLowerCase().includes(q) || String(tx.id).toLowerCase().includes(q);
        const matchesStatus = statusFilter === "All status" || tx.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [rawTransactions, searchQuery, statusFilter]
  );

  return (
    <>
      <PricingEditModal isOpen={isEditOpen} onClose={() => onEditOpenChange(false)} service={activeService} onUpdate={handleUpdateSuccess} />
      <SuccessModal isOpen={isSuccessOpen} onClose={() => onSuccessOpenChange(false)} serviceName={activeService?.name} />
      <PauseModal isOpen={isPauseOpen} onClose={() => onPauseOpenChange(false)} serviceName={activeService?.name} onConfirm={handlePauseConfirm} />
      <DeleteModal isOpen={isDeleteOpen} onClose={() => onDeleteOpenChange(false)} serviceName={activeService?.name} onConfirm={handleDeleteConfirm} />
      <PaymentProcessConfirmationModal isOpen={isConfirmOpen} onClose={() => onConfirmOpenChange(false)} onConfirm={handleMarkAsPaid} />
      <PaymentDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => onDetailsOpenChange(false)}
        payment={activePayment}
        onApprove={handleApprove}
        onReject={handleReject}
        onMarkAsPaid={() => onConfirmOpen()}
      />

      <RootContainer>
        <MainHeadingAndCTA heading="Payments" description="Manage customer payments and transactions" />

        <Container className="bg-transparent pt-0 mt-[-20px]">
          <div className="flex items-stretch gap-4 mb-10 overflow-x-auto scrollbar-none pb-2">
            <StatCard
              label="Total Revenue"
              value={formatCurrency(totalRevenue)}
              loading={bookingsLoading || payoutsLoading}
              trend="+12.5% from last month"
              icon={<DollarSign size={20} className="text-[#4CAF50]" />}
            />
            <StatCard
              label="Total Payouts"
              value={formatCurrency(totalPayouts)}
              loading={bookingsLoading || payoutsLoading}
              trend="+12.5% from last month"
              trendColor="text-[#FB923C]"
              icon={<DollarSign size={20} className="text-[#64748B]" />}
            />
            <StatCard
              label="Add-On Revenue"
              value={formatCurrency(addOnRevenue)}
              loading={bookingsLoading || payoutsLoading}
              trend="+12.5% from last month"
              icon={<PieChart size={20} className="text-[#3B82F6]" />}
            />
            <StatCard
              label="Platform Fee"
              value={formatCurrency(platformFee)}
              loading={bookingsLoading || payoutsLoading}
              trend="+12.5% from last month"
              icon={<BarChart2 size={20} className="text-[#64748B]" />}
            />
            <StatCard
              label="Net Margin"
              value={formatCurrency(netMargin)}
              loading={bookingsLoading || payoutsLoading}
              trend="+12.5% from last month"
              isGreen={true}
              icon={<DollarSign size={20} className="text-[#4CAF50]" />}
            />
          </div>

          <div className="bg-white w-fit rounded-[32px] border border-gray-100 shadow-sm flex gap-4 mb-10 overflow-x-auto p-2 scrollbar-none">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSearchQuery("");
                  setStatusFilter("All status");
                }}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${activeTab === tab ? "bg-[#D9DDDE] text-[#001C34] border-[1px] border-[#B0B8BB] shadow-sm" : "text-gray-500 hover:bg-[#D9DDDE] hover:text-[#001C34]"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === TABS[0] ? (
            <div className="bg-[#FFFFFF] p-6 lg:p-10 rounded-[32px] border border-gray-100 shadow-sm">
              <div className="mb-10">
                <h1 className="text-[14px] lg:text-[20px] font-bold text-[#001C34] mb-2">Pricing Management</h1>
                <p className="text-[14px] text-[#374758] font-[400] tracking-tight">Configure base rates, multipliers, and dynamic pricing rules</p>
              </div>

              <div className="flex items-center gap-8 border-b border-gray-100 mb-10 overflow-x-auto scrollbar-none pb-1">
                {PRICING_SUB_TABS.map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActivePricingSubTab(tab)}
                    className={`pb-4 px-1 text-[14px] font-[500] transition-all relative ${activePricingSubTab === tab
                      ? "text-[#3B82F6]"
                      : "text-[#344256] hover:text-[#001C34]"
                      }`}
                  >
                    {tab}
                    {activePricingSubTab === tab && (
                      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#3B82F6] rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              {activePricingSubTab === "Airport Tiers" ? (
                <AirportTiersTable />
              ) : activePricingSubTab === "Base Packages" ? (
                <BasePackagesGrid />
              ) : activePricingSubTab === "Add-Ons" ? (
                <AddOnsTable />
              ) : activePricingSubTab === "Dynamic Rules" ? (
                <DynamicRulesGrid />
              ) : activePricingSubTab === "Cancellation Fee Policy" ? (
                <CancellationPolicyGrid />
              ) : (
                <>
                  <div className="flex flex-col md:flex-row gap-4 mb-10">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="text"
                        placeholder="search services"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full h-14 pl-12 pr-4 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-sm font-medium"
                      />
                    </div>
                    <div className="flex gap-4">
                      <Dropdown placement="bottom-end">
                        <DropdownTrigger>
                          <button className="h-14 px-8 bg-white border border-gray-200 rounded-2xl flex items-center gap-2 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all">
                            <Filter size={18} />
                            {statusFilter}
                            <ChevronDown size={18} />
                          </button>
                        </DropdownTrigger>
                        <DropdownMenu
                          aria-label="Filter Status"
                          selectionMode="single"
                          selectedKeys={new Set([statusFilter])}
                          onSelectionChange={keys => setStatusFilter(Array.from(keys)[0])}
                          classNames={{
                            base: "bg-white rounded-xl shadow-xl border border-gray-100 p-2 min-w-[200px]",
                          }}
                        >
                          <DropdownItem key="All status" className="rounded-lg h-12 px-4 font-bold text-gray-700">
                            All status
                          </DropdownItem>
                          <DropdownItem key="Active" className="rounded-lg h-12 px-4 font-bold text-green-600">
                            Active
                          </DropdownItem>
                          <DropdownItem key="Paused" className="rounded-lg h-12 px-4 font-bold text-orange-600">
                            Paused
                          </DropdownItem>
                        </DropdownMenu>
                      </Dropdown>
                    </div>
                  </div>

                  {pricingLoading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      {[1, 2].map(i => (
                        <div key={i} className="bg-white rounded-3xl border border-gray-200 h-[500px] animate-pulse" />
                      ))}
                    </div>
                  ) : filteredServices.length === 0 ? (
                    <p className="text-gray-400 text-center py-20">No services found</p>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      {filteredServices.map(service => (
                        <ServicePricingCard 
                          key={service.id} 
                          service={service} 
                          onEdit={handleEdit} 
                          onPause={handlePause} 
                          onDelete={handleDelete} 
                          onTogglePriority={handleTogglePriority}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : activeTab === TABS[1] ? (
            <div className="bg-[#FFFFFF] p-6 lg:p-10 rounded-[32px] border border-gray-100 shadow-sm">
              <div className="mb-10">
                <h2 className="text-[20px] lg:text-[24px] font-bold text-[#001C34] mb-2 tracking-tight">Clients Transactions</h2>
              </div>

              <div className="flex flex-col md:flex-row gap-4 mb-10 items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full h-14 pl-14 pr-4 bg-white border border-gray-100 rounded-[14px] focus:outline-none transition-all text-[15px] font-medium shadow-none"
                  />
                </div>
                <div className="flex gap-4">
                  <Dropdown placement="bottom-end">
                    <DropdownTrigger>
                      <button className="h-14 px-8 bg-white border border-gray-100 rounded-[14px] flex items-center gap-2 text-[15px] font-medium text-[#374151] hover:bg-gray-50 transition-all shadow-none">
                        <Filter size={20} className="text-gray-400" />
                        {statusFilter}
                        <ChevronDown size={18} className="text-gray-400" />
                      </button>
                    </DropdownTrigger>
                    <DropdownMenu
                      aria-label="Filter Status"
                      selectionMode="single"
                      onSelectionChange={keys => setStatusFilter(Array.from(keys)[0])}
                      className="bg-white"
                    >
                      {transactionStatusOptions.map(status => (
                        <DropdownItem key={status}>{status}</DropdownItem>
                      ))}
                    </DropdownMenu>
                  </Dropdown>
                </div>
              </div>

              <div className="flex flex-col gap-8">
                {transactionsLoading ? (
                  [1, 2, 3].map(i => <div key={i} className="bg-white rounded-[24px] border border-gray-100 h-32 animate-pulse" />)
                ) : filteredTransactions.length === 0 ? (
                  <p className="text-gray-400 text-center py-20">No transactions found</p>
                ) : (
                  filteredTransactions.map(tx => (
                    <ClientTransactionRow
                      key={tx.id}
                      transaction={tx}
                      onView={handleViewDetails}
                      onApprove={() => handleApprove(tx)}
                      onReject={() => handleReject(tx)}
                    />
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#FFFFFF] p-6 lg:p-10 rounded-[32px] border border-gray-100 shadow-sm">
              <div className="mb-10">
                <h2 className="text-[14px] lg:text-[20px] font-bold text-[#001C34] mb-2">Concierge Payout Structure</h2>
                <p className="text-[14px] text-[#374758] font-[400] tracking-tight">Transactions, base payouts, tier adjustments, and performance bonuses</p>
              </div>

              <div className="flex items-center gap-8 border-b border-gray-100 mb-10 overflow-x-auto scrollbar-none pb-1">
                {CONCIERGE_SUB_TABS.map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveConciergeSubTab(tab)}
                    className={`pb-4 text-[13px] lg:text-[14px] font-medium transition-all relative whitespace-nowrap px-2 ${activeConciergeSubTab === tab ? "text-[#001C34]" : "text-[#344256] hover:text-gray-600"
                      }`}
                  >
                    {tab} {tab === "Transactions" && `(${rawTransactions.length})`}
                    {activeConciergeSubTab === tab && <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#3B82F6] rounded-t-full shadow-[0_-2px_8px_rgba(59,130,246,0.3)]" />}
                  </button>
                ))}
              </div>

              {activeConciergeSubTab === "Transactions" ? (
                <>
                  <div className="flex flex-col md:flex-row gap-4 mb-10 items-center">
                    <div className="relative flex-1">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="text"
                        placeholder="Search"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full h-14 pl-14 pr-4 bg-white border border-gray-100 rounded-[14px] focus:outline-none transition-all text-[15px] font-medium shadow-none"
                      />
                    </div>
                    <div className="flex gap-4">
                      <Dropdown placement="bottom-end">
                        <DropdownTrigger>
                          <button className="h-14 px-8 bg-white border border-gray-100 rounded-[14px] flex items-center gap-2 text-[15px] font-bold text-[#374151] hover:bg-gray-50 transition-all shadow-none">
                            <Filter size={20} className="text-gray-400" />
                            {statusFilter}
                            <ChevronDown size={18} className="text-gray-400" />
                          </button>
                        </DropdownTrigger>
                        <DropdownMenu
                          aria-label="Filter Status"
                          selectionMode="single"
                          onSelectionChange={keys => setStatusFilter(Array.from(keys)[0])}
                          className="bg-white"
                        >
                          {transactionStatusOptions.map(status => (
                            <DropdownItem key={status}>{status}</DropdownItem>
                          ))}
                        </DropdownMenu>
                      </Dropdown>
                    </div>
                  </div>

                  <div className="flex flex-col gap-6">
                    {transactionsLoading ? (
                      [1, 2, 3].map(i => <div key={i} className="bg-white rounded-[20px] border border-gray-100 h-24 animate-pulse" />)
                    ) : filteredTransactions.length === 0 ? (
                      <p className="text-gray-400 text-center py-20">No transactions found</p>
                    ) : (
                      filteredTransactions.map(tx => (
                        <ConciergeTransactionRow
                          key={tx.id}
                          transaction={tx}
                          onView={handleViewDetails}
                          onApprove={handleApprove}
                          onReject={handleReject}
                          onMarkAsPaid={() => (setActivePayment(tx), onConfirmOpen())}
                        />
                      ))
                    )}
                  </div>
                </>
              ) : activeConciergeSubTab === "Package Payouts" ? (
                <ConciergePackagePayouts />
              ) : activeConciergeSubTab === "Add-On Payouts" ? (
                <ConciergeAddOnPayouts />
              ) : activeConciergeSubTab === "Bonuses & Adjustments" ? (
                <ConciergeBonusesAdjustments />
              ) : null}
            </div>
          )}
        </Container >
      </RootContainer >
    </>
  );
}

function StatCard({ label, value, icon, loading, trend, trendColor = "text-[#10B981]", isGreen = false }) {
  return (
    <div className={`p-4 rounded-[16px] border transition-all h-full flex flex-col justify-between shrink-0 min-w-[220px] flex-1 ${isGreen ? "bg-[#F0FDF4] border-[#BBF7D0]" : "bg-white border-gray-100 shadow-sm"}`}>
      <div className="flex justify-between items-start mb-2">
        <p className="text-[13px] font-bold text-[#64748B]">{label}</p>
        <div className="p-0.5">{icon}</div>
      </div>

      <div className="mb-2">
        {loading ? (
          <div className="h-7 w-20 bg-gray-200 rounded animate-pulse" />
        ) : (
          <p className="text-[20px] xl:text-[24px] font-bold text-[#001C34] tracking-tight">{value}</p>
        )}
      </div>

      <div className={`flex items-center gap-1 ${trendColor} font-bold text-[10px] xl:text-[11px]`}>
        <TrendingUp size={12} />
        <span>{trend}</span>
      </div>
    </div>
  );
}
