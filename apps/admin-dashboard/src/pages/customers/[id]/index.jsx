import { RootContainer, Tab, Tabs } from "@ui/components";
import { Link, useParams } from "react-router";
import { ChevronRight, Copy, MessageSquare, FileText, Clock, Calendar } from "lucide-react";
import { Overview } from "./sections/Overview";
import { AdminActions } from "./sections/AdminActions";
import { KYCVerification } from "./sections/KYCVerification";
import { BookingHistory } from "./sections/BookingHistory";
import { Fragment, useMemo, useState } from "react";
import { useStartChat } from "@ui/hooks";
import {
  useGetCustomerBookingHistoryQuery,
  useGetCustomerKycQuery,
  useGetCustomerLastBookingQuery,
  useGetCustomerProfilesQuery,
  useGetUserProfileQuery,
} from "@ui/api";
import dayjs from "@ui/lib/dayjs";
import { DATE_FORMATS } from "@config";

const PDF_PAGE_WIDTH = 612;
const PDF_PAGE_HEIGHT = 792;
const PDF_MARGIN = 48;
const PDF_MAX_TEXT_WIDTH = PDF_PAGE_WIDTH - PDF_MARGIN * 2;
const PDF_LINE_HEIGHT = 16;

function escapePdfText(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapPdfText(text, maxChars = 90) {
  const source = String(text ?? "").trim();
  if (!source) return [""];

  const words = source.split(/\s+/);
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) lines.push(current);

    if (word.length <= maxChars) {
      current = word;
      continue;
    }

    let remaining = word;
    while (remaining.length > maxChars) {
      lines.push(remaining.slice(0, maxChars - 1) + "-");
      remaining = remaining.slice(maxChars - 1);
    }
    current = remaining;
  }

  if (current) lines.push(current);
  return lines;
}

function buildPdfStream(lines, pageNumber, pageCount) {
  const commands = [];
  let y = PDF_PAGE_HEIGHT - PDF_MARGIN;
  const approxCharWidth = 6.2;
  const maxChars = Math.max(24, Math.floor(PDF_MAX_TEXT_WIDTH / approxCharWidth));

  for (const line of lines) {
    const size = line.size || 12;
    const fontKey = line.bold ? "F2" : "F1";
    const wrapped = wrapPdfText(line.text, maxChars);

    for (const segment of wrapped) {
      if (y < PDF_MARGIN + 30) break;
      commands.push(`BT /${fontKey} ${size} Tf 1 0 0 1 ${PDF_MARGIN} ${y} Tm (${escapePdfText(segment)}) Tj ET`);
      y -= line.gapAfter || PDF_LINE_HEIGHT;
    }

    if (y < PDF_MARGIN + 30) break;
  }

  commands.push(
    `BT /F1 10 Tf 1 0 0 1 ${PDF_MARGIN} 24 Tm (${escapePdfText(`Page ${pageNumber} of ${pageCount}`)}) Tj ET`
  );

  return commands.join("\n");
}

function createPdfBlob(pages) {
  const encoder = new TextEncoder();
  const pageCount = pages.length;
  const catalogObjectId = 1;
  const pagesObjectId = 2;
  const regularFontObjectId = 3;
  const boldFontObjectId = 4;

  const objects = new Map([
    [catalogObjectId, "<< /Type /Catalog /Pages 2 0 R >>"],
    [pagesObjectId, ""],
    [regularFontObjectId, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"],
    [boldFontObjectId, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"],
  ]);

  const pageObjectIds = [];

  pages.forEach((pageLines, index) => {
    const pageObjectId = 5 + index * 2;
    const contentObjectId = pageObjectId + 1;
    const stream = buildPdfStream(pageLines, index + 1, pageCount);
    const streamLength = encoder.encode(stream).length;

    objects.set(
      contentObjectId,
      `<< /Length ${streamLength} >>\nstream\n${stream}\nendstream`
    );
    objects.set(
      pageObjectId,
      `<< /Type /Page /Parent ${pagesObjectId} 0 R /MediaBox [0 0 ${PDF_PAGE_WIDTH} ${PDF_PAGE_HEIGHT}] /Resources << /Font << /F1 ${regularFontObjectId} 0 R /F2 ${boldFontObjectId} 0 R >> >> /Contents ${contentObjectId} 0 R >>`
    );
    pageObjectIds.push(pageObjectId);
  });

  objects.set(
    pagesObjectId,
    `<< /Type /Pages /Count ${pageCount} /Kids [${pageObjectIds.map(id => `${id} 0 R`).join(" ")}] >>`
  );

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  const maxObjectId = 4 + pageCount * 2;

  for (let id = 1; id <= maxObjectId; id += 1) {
    offsets[id] = encoder.encode(pdf).length;
    pdf += `${id} 0 obj\n${objects.get(id)}\nendobj\n`;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${maxObjectId + 1}\n`;
  pdf += "0000000000 65535 f \n";

  for (let id = 1; id <= maxObjectId; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${maxObjectId + 1} /Root ${catalogObjectId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([encoder.encode(pdf)], { type: "application/pdf" });
}

function formatReportValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
}

function buildCustomerReportPages({ customer, customerKyc, lastBooking, bookings }) {
  const basePages = [[]];
  let currentPage = basePages[0];
  let lineBudget = 0;
  const maxLinesPerPage = 40;

  const pushLine = line => {
    const estimatedLines = wrapPdfText(line.text, 90).length;
    if (lineBudget + estimatedLines > maxLinesPerPage) {
      currentPage = [];
      basePages.push(currentPage);
      lineBudget = 0;
    }
    currentPage.push(line);
    lineBudget += estimatedLines;
  };

  const pushSpacer = (count = 1) => {
    for (let i = 0; i < count; i += 1) pushLine({ text: " ", size: 12 });
  };

  const formatMoney = value => {
    const amount = Number(value || 0);
    return `$${amount.toFixed(2)}`;
  };

  pushLine({ text: "Customer Report", bold: true, size: 20, gapAfter: 22 });
  pushLine({ text: `Generated: ${dayjs().format("YYYY-MM-DD HH:mm:ss")}`, size: 11 });
  pushSpacer();

  pushLine({ text: "Customer Summary", bold: true, size: 14, gapAfter: 18 });
  pushLine({ text: `Name: ${formatReportValue(`${customer.firstName || ""} ${customer.lastName || ""}`.trim())}` });
  pushLine({ text: `User ID: ${formatReportValue(customer.userId)}` });
  pushLine({ text: `Email: ${formatReportValue(customer.email)}` });
  pushLine({ text: `Phone: ${formatReportValue(customer.phoneNo)}` });
  pushLine({
    text: `Address: ${formatReportValue(customer.address?.address || customer.address?.city || customer.address?.country)}`,
  });
  pushLine({ text: `Member Since: ${formatReportValue(customer.createdAtLabel)}` });
  pushLine({ text: `Last Active: ${formatReportValue(`${customer.lastActive} ${customer.lastActiveTime}`.trim())}` });
  pushSpacer();

  pushLine({ text: "Account Metrics", bold: true, size: 14, gapAfter: 18 });
  pushLine({ text: `Total Spent: ${formatMoney(customer.totalSpent)}` });
  pushLine({ text: `Total Bookings: ${formatReportValue(customer.totalBookings)}` });
  pushLine({ text: `Average Rating: ${Number(customer.averageRating || 0).toFixed(1)}` });
  pushSpacer();

  pushLine({ text: "KYC", bold: true, size: 14, gapAfter: 18 });
  pushLine({ text: `Status: ${formatReportValue(customerKyc?.status || (customer?.verified ? "VERIFIED" : "-"))}` });
  pushLine({
    text: `Verified At: ${formatReportValue(
      customerKyc?.verifiedAt
        ? dayjs(customerKyc.verifiedAt).format(DATE_FORMATS.GLOBAL)
        : customer?.verification?.verifiedAt
          ? dayjs(customer.verification.verifiedAt).format(DATE_FORMATS.GLOBAL)
          : "-"
    )}`,
  });
  pushSpacer();

  pushLine({ text: "Last Booking", bold: true, size: 14, gapAfter: 18 });
  pushLine({ text: `Booking ID: ${formatReportValue(lastBooking?.bookingId || lastBooking?._id)}` });
  pushLine({ text: `Service: ${formatReportValue(lastBooking?.serviceType)}` });
  pushLine({ text: `Status: ${formatReportValue(lastBooking?.status)}` });
  pushLine({
    text: `Date: ${formatReportValue(
      lastBooking?.flight?.dateTime ? dayjs(lastBooking.flight.dateTime).format(DATE_FORMATS.GLOBAL) : lastBooking?.createdAt ? dayjs(lastBooking.createdAt).format(DATE_FORMATS.GLOBAL) : "-"
    )}`,
  });
  pushLine({
    text: `Amount: ${formatMoney(lastBooking?.payment?.amountPaid?.amount ?? lastBooking?.price?.basePrice ?? 0)}`,
  });
  pushSpacer();

  pushLine({ text: "Booking History", bold: true, size: 14, gapAfter: 18 });
  if (!bookings.length) {
    pushLine({ text: "No bookings available." });
  } else {
    bookings.forEach((booking, index) => {
      const bookingDate = booking?.flight?.dateTime
        ? dayjs(booking.flight.dateTime).format(DATE_FORMATS.GLOBAL)
        : booking?.createdAt
          ? dayjs(booking.createdAt).format(DATE_FORMATS.GLOBAL)
          : "-";
      const amount = booking?.payment?.amountPaid?.amount ?? booking?.price?.basePrice ?? 0;

      pushLine({
        text: `${index + 1}. ${formatReportValue(booking.bookingId || booking._id)} | ${formatReportValue(booking.serviceType)} | ${formatReportValue(booking.status)} | ${bookingDate} | ${formatMoney(amount)}`,
      });
    });
  }

  return basePages;
}

export function CustomerProfile() {
  const { id } = useParams();
  const [selectedTab, setSelectedTab] = useState("overview");
  const { start: startChat, isChartStartLoading } = useStartChat();

  const { data: customerListData, isLoading: customerListLoading, isFetching: customerListFetching } = useGetCustomerProfilesQuery(
    { page: 1, limit: 1, userId: id },
    {
      skip: !id,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );
  const { data: customerProfileData, isLoading: customerProfileLoading, isFetching: customerProfileFetching } = useGetUserProfileQuery(
    { id },
    { skip: !id }
  );
  const { data: bookingHistoryData, isLoading: bookingsLoading, isFetching: bookingsFetching } = useGetCustomerBookingHistoryQuery(
    { userId: id, page: 1, limit: 50 },
    { skip: !id }
  );
  const { data: lastBookingData, isLoading: lastBookingLoading, isFetching: lastBookingFetching } = useGetCustomerLastBookingQuery(
    { userId: id },
    { skip: !id }
  );
  const { data: kycData, isLoading: kycLoading, isFetching: kycFetching } = useGetCustomerKycQuery(
    { userId: id },
    { skip: !id }
  );

  const summaryCustomers = Array.isArray(customerListData?.data)
    ? customerListData.data
    : Array.isArray(customerListData?.data?.data)
      ? customerListData.data.data
      : [];
  const summaryCustomer = summaryCustomers[0] || {};
  const profileCustomer = customerProfileData?.data || {};
  const actionTargetUserId = id || profileCustomer?._id || summaryCustomer?._id || "";
  const bookings = bookingHistoryData?.data?.data || [];
  const lastBooking = lastBookingData?.data || null;
  const customerKyc = kycData?.data || null;
  const loading = customerListLoading || customerListFetching || customerProfileLoading || customerProfileFetching;
  const tabsLoading = bookingsLoading || bookingsFetching || lastBookingLoading || lastBookingFetching || kycLoading || kycFetching;

  const customer = useMemo(() => {
    const summaryAnalytics = summaryCustomer?.analytics || {};
    const profileAnalytics = profileCustomer?.analytics || {};

    const merged = {
      ...profileCustomer,
      ...summaryCustomer,
      address: {
        ...(profileCustomer?.address || {}),
        ...(summaryCustomer?.address || {}),
      },
      analytics: {
        ...profileAnalytics,
        ...summaryAnalytics,
      },
      profile: {
        ...(profileCustomer?.profile || {}),
        ...(summaryCustomer?.profile || {}),
      },
      verification: {
        ...(profileCustomer?.verification || {}),
        ...(summaryCustomer?.verification || {}),
      },
    };
    const lastActive = merged?.updatedAt ? dayjs(merged.updatedAt) : null;
    return {
      ...merged,
      userId: merged?._id || "-",
      avatar: merged?.img_url || null,
      lastActive: lastActive ? lastActive.format(DATE_FORMATS.GLOBAL) : "-",
      lastActiveTime: lastActive ? lastActive.format("hh:mm A") : "-",
      dateOfBirth: merged?.dateOfBirth || "-",
      occupation: merged?.occupation || "-",
      createdAtLabel: merged?.createdAt ? dayjs(merged.createdAt).format(DATE_FORMATS.GLOBAL) : "-",
      totalSpent: Number(summaryAnalytics?.spent ?? merged?.analytics?.spent ?? 0),
      totalBookings: Number(summaryAnalytics?.count ?? merged?.analytics?.count ?? 0),
      averageRating: Number(summaryAnalytics?.rating ?? merged?.analytics?.rating ?? 0),
    };
  }, [profileCustomer, summaryCustomer]);

  const contactRows = useMemo(
    () =>
      [
        { label: "Phone", value: customer?.phoneNo },
        { label: "Email", value: customer?.email },
        { label: "Country", value: customer?.address?.country },
        { label: "Address", value: customer?.address?.address || customer?.address?.city },
      ].filter(item => item.value),
    [customer]
  );

  const personalRows = useMemo(
    () =>
      [
        { label: "Member since", value: customer?.createdAtLabel },
        {
          label: "KYC Status",
          value: customerKyc?.status || (customer?.verified ? "VERIFIED" : ""),
        },
        {
          label: "Verification Date",
          value: customerKyc?.verifiedAt
            ? dayjs(customerKyc.verifiedAt).format(DATE_FORMATS.GLOBAL)
            : customer?.verification?.verifiedAt
              ? dayjs(customer.verification.verifiedAt).format(DATE_FORMATS.GLOBAL)
              : "",
        },
        { label: "Special Request", value: customer?.profile?.specialRequest },
      ].filter(item => item.value),
    [customer, customerKyc]
  );

  const getActiveTabName = () => {
    switch (selectedTab) {
      case "overview":
        return "Overview";
      case "booking-history":
        return "Booking History";
      case "kyc-verification":
        return "KYC & Verification";
      case "admin-actions":
        return "Admin Actions";
      default:
        return "Overview";
    }
  };

  function copyUserId() {
    if (customer?.userId) navigator.clipboard.writeText(customer.userId);
  }

  async function handleMessageUser() {
    if (!actionTargetUserId) {
      return;
    }
    await startChat({ targetUserId: actionTargetUserId });
  }

  function handleGenerateReport() {
    if (!actionTargetUserId) {
      return;
    }

    const pages = buildCustomerReportPages({ customer, customerKyc, lastBooking, bookings });
    const blob = createPdfBlob(pages);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `customer-report-${actionTargetUserId}.pdf`;
    link.target = "_blank";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <RootContainer>
      <div className="flex items-center gap-4 mb-8">
        <Link to="/customers" className="flex items-center justify-center px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-[#001C34] font-bold gap-2">
          <ChevronRight size={20} className="rotate-180" />
          <span>Back</span>
        </Link>
        <div className="flex items-center gap-2 text-[16px]">
          <Link to="/customers" className="text-gray-500 font-medium hover:text-gray-700">
            Customers
          </Link>
          <ChevronRight size={18} className="text-gray-400" />
          <span className="text-gray-500 font-medium whitespace-nowrap">Customer Profile</span>
          <ChevronRight size={18} className="text-gray-400" />
          <span className="text-[#409EDB] font-bold">{getActiveTabName()}</span>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-8 mb-8">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto] gap-8 mb-8">
          <div className="flex items-center gap-6 min-w-0">
            <div className="relative">
              {customer.avatar ? (
                <img src={customer.avatar} alt={customer.firstName || "Customer"} className="w-24 h-24 rounded-full border-4 border-white shadow-xl object-cover" />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-500">
                  {(customer.firstName?.[0] || "") + (customer.lastName?.[0] || "") || "NA"}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-4">
                <h1 className="text-[28px] font-bold text-[#111827] break-words">{`${customer.firstName || ""} ${customer.lastName || ""}`.trim() || "-"}</h1>
                <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-100 shrink-0">
                  <span>
                    User ID: <span className="text-[#409EDB] font-bold">{customer.userId}</span>
                  </span>
                  <button type="button" onClick={copyUserId} className="text-gray-400 hover:text-gray-600">
                    <Copy size={14} />
                  </button>
                </div>
              </div>

              <div className="text-[#6B7280] text-[16px]">{customer.email || "-"}</div>

              <div className="flex flex-wrap items-center gap-6 text-[14px] text-[#6B7280] mt-1">
                <div className="flex items-center gap-2">
                  <span>Last active:</span>
                </div>
                <div className="flex items-center gap-2 text-[#111827] font-medium">
                  <Calendar size={16} className="text-gray-400" />
                  <span>{customer.lastActive}</span>
                </div>
                <div className="flex items-center gap-2 text-[#111827] font-medium">
                  <Clock size={16} className="text-gray-400" />
                  <span>{customer.lastActiveTime}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-start xl:justify-end gap-4">
            <button
              type="button"
              onClick={handleMessageUser}
              disabled={isChartStartLoading || !actionTargetUserId}
              className="px-6 h-12 rounded-full bg-gray-50 text-[#374151] font-semibold hover:bg-gray-100 flex items-center gap-2 transition-all border border-gray-100 shadow-sm disabled:opacity-50"
            >
              <MessageSquare size={18} />
              Message User
            </button>
            <button
              type="button"
              onClick={handleGenerateReport}
              disabled={!actionTargetUserId}
              className="px-6 h-12 rounded-full bg-[#001C34] text-white font-bold hover:bg-[#002545] flex items-center gap-2 transition-all shadow-md disabled:opacity-50"
            >
              <FileText size={18} />
              Generate Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-gray-100">
          <div className="flex flex-col gap-4">
            <h3 className="text-[16px] font-bold text-[#111827] uppercase tracking-wider">Contact Information</h3>
            {contactRows.length ? (
              <div className="grid grid-cols-[100px_1fr] gap-y-3 text-[14px]">
                {contactRows.map(item => (
                  <Fragment key={item.label}>
                    <span className="text-[#6B7280]">{item.label}:</span>
                    <span className="font-semibold text-[#111827]">{item.value}</span>
                  </Fragment>
                ))}
              </div>
            ) : (
              <div className="text-[14px] text-[#6B7280]">No contact information provided.</div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-[16px] font-bold text-[#111827] uppercase tracking-wider">Personal Details</h3>
            {personalRows.length ? (
              <div className="grid grid-cols-[140px_1fr] gap-y-3 text-[14px]">
                {personalRows.map(item => (
                  <Fragment key={item.label}>
                    <span className="text-[#6B7280]">{item.label}:</span>
                    <span className="font-semibold text-[#111827]">{item.value}</span>
                  </Fragment>
                ))}
              </div>
            ) : (
              <div className="text-[14px] text-[#6B7280]">No personal details provided.</div>
            )}
          </div>
        </div>
      </div>

      <Tabs
        selectedKey={selectedTab}
        onSelectionChange={setSelectedTab}
        classNames={{
          tabList: "bg-white rounded-full p-1 border border-gray-100 w-fit mb-8",
          tab: "rounded-full px-8",
          cursor: "bg-gray-100 rounded-full",
        }}
      >
        <Tab key="overview" title="Overview">
          <Overview customer={customer} bookings={bookings} lastBooking={lastBooking} loading={loading || tabsLoading} />
        </Tab>
        <Tab key="booking-history" title="Booking History">
          <BookingHistory bookings={bookings} isLoading={bookingsLoading || bookingsFetching} />
        </Tab>
        <Tab key="kyc-verification" title="KYC & Verification">
          <KYCVerification customer={customer} kyc={customerKyc} isLoading={kycLoading || kycFetching} />
        </Tab>
        <Tab key="admin-actions" title="Admin Actions">
          <AdminActions customerId={id} />
        </Tab>
      </Tabs>
    </RootContainer>
  );
}
