const ACTIVITY_FEED = [
  { id: 1, time: "2 min ago", text: "WG2026-AF43JH marked complete by David Williams", type: "success" },
  { id: 2, time: "10 min ago", text: "WG2026-ER23K concierge en route (James Chen)", type: "warning" },
  { id: 3, time: "30 min ago", text: "WG2026-6DS21 assigned to Sarah Martinez", type: "info" },
  { id: 4, time: "30 min ago", text: "Flight delay alert: UA 1234 +25 minutes", type: "error" },
  { id: 5, time: "2 min ago", text: "New booking created: WG2026-FDGFER", type: "default" },
];

const AVAILABLE_CONCIERGES = [
  { id: 1, name: "Ezekiel Olayiwola", rating: 4.9, jobs: 342, status: "online", img: "https://i.pravatar.cc/150?u=1" },
  { id: 2, name: "Maya Chen", rating: 4.8, jobs: 276, status: "online", img: "https://i.pravatar.cc/150?u=2" },
  { id: 3, name: "Raj Patel", rating: 4.7, jobs: 210, status: "busy", img: "https://i.pravatar.cc/150?u=3" },
  { id: 4, name: "Sofia Martinez", rating: 4.6, jobs: 150, status: "online", img: "https://i.pravatar.cc/150?u=4" },
];

function getPriority(dateTime) {
  if (!dateTime) return "Low Priority";
  const diffHours = (new Date(dateTime).getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours <= 6) return "High Priority";
  if (diffHours <= 24) return "Medium Priority";
  return "Low Priority";
}

const getPriorityStyle = (priority) => {
  if (priority === "High Priority") return "text-red-600 bg-red-50";
  if (priority === "Medium Priority") return "text-orange-500 bg-orange-50";
  return "text-green-500 bg-green-50";
};

export function DashboardBooking() {
  const { page, pageSet, rowsPerPage } = usePagination({ defaultRowsPerPage: 10 });
  const { dayjstz } = useDayjs();
  const [selectedDate, selectedDateSet] = useState(DEFAULT_DATE_RANGE);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIn, setSearchIn] = useState("");
  const [searchFor, setSearchFor] = useState("");
  const [redPager, setRedPager] = useState("DM");
  const [show, setShow] = useState("");
  const [hide, setHide] = useState("");
  const [online, setOnline] = useState(false);
  const [incPaidJobs, setIncPaidJobs] = useState(false);
  const [incSettledJobs, setIncSettledJobs] = useState(false);
  const [alias, setAlias] = useState("All");
  const [vehicle, setVehicle] = useState("All");
  const [showAlert, setShowAlert] = useState(true);

  const queryArgs = useMemo(() => {
    const dateRange = buildQueryDateRange(selectedDate);
    return {
      page,
      limit: rowsPerPage,
      "createdAt[gte]": dateRange.gte,
      "createdAt[lte]": dateRange.lte,
      ...(searchQuery ? { search: searchQuery } : {}),
      ...(searchIn ? { searchIn } : {}),
    };
  }, [page, rowsPerPage, selectedDate, searchQuery, searchIn]);

  const { data, isLoading, isFetching } = useGetDispatchBookingsQuery(queryArgs);
  const { data: rawBookings = [], pagination } = usePaginate({ data, isLoading });

  const bookings = useMemo(() => {
    return rawBookings.map((b) => ({
      ...b,
      priority: getPriority(b?.flight?.dateTime),
      totalAmount: Number(b?.price?.basePrice || 0),
    }));
  }, [rawBookings]);

  const totalCount = pagination?.totalDocuments || 0;
  const totalRevenue = useMemo(() => bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0), [bookings]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-4 px-6 md:px-8 pb-10">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 bg-white shadow-sm hover:bg-gray-50 transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            Back
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#001C34] tracking-tight">Dispatch Operations</h1>
            <p className="text-gray-500 text-sm">Live Operations Floor</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
             <RefreshCw size={16} className="text-gray-400" /> Auto-Refresh ON
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-full border border-green-200 text-sm font-bold">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             Live
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {showAlert && (
        <div className="bg-[#FEF2F2] border border-[#FEE2E2] text-[#DC2626] text-sm px-4 py-3.5 rounded-xl flex justify-between items-center mb-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-[11px] font-bold">!</div>
            <span className="font-semibold">2 unassigned bookings require immediate attention</span>
          </div>
          <button onClick={() => setShowAlert(false)} className="opacity-60 hover:opacity-100 transition-all">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex flex-col xl:flex-row gap-6 items-start">
        
        {/* Left Column (Table Area) */}
        <div className="flex-1 min-w-0 bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 pb-0">
            <h2 className="text-xl font-bold text-[#001C34] mb-6">
              All Dispatches ({totalCount.toLocaleString()})
            </h2>

            {/* Filters */}
            <div className="flex flex-wrap items-end gap-x-4 gap-y-5 mb-6">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-gray-500">Search Date:</label>
                <div className="h-9">
                  <DateRangePicker selectedDate={selectedDate} selectedDateSet={selectedDateSet} />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-gray-500">Search In:</label>
                <select className="h-9 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white min-w-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>Select</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-gray-500">Search For:</label>
                <input type="text" className="h-9 px-3 border border-gray-200 rounded-lg text-sm bg-white w-32 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-gray-500">#res/page:</label>
                <select className="h-9 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white w-20 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>100</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-gray-500">Show:</label>
                <select className="h-9 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white w-24 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>Show</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-gray-500">Hide:</label>
                <select className="h-9 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white w-24 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>Hide</option>
                </select>
              </div>

              <div className="flex items-center gap-3 h-9">
                <label className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                  <input type="checkbox" className="rounded-sm border-gray-300 text-[#001C34] focus:ring-[#001C34]" />
                  Online
                </label>
                <label className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                  <input type="checkbox" className="rounded-sm border-gray-300 text-[#001C34] focus:ring-[#001C34]" />
                  Inc Paid Jobs
                </label>
                <label className="flex items-center gap-2 text-xs text-gray-600 font-medium whitespace-nowrap">
                  <input type="checkbox" className="rounded-sm border-gray-300 text-[#001C34] focus:ring-[#001C34]" />
                  Inc Settled Jobs
                </label>
              </div>

              <div className="flex flex-col items-end flex-1 min-w-[120px] gap-1">
                <span className="text-[11px] font-bold text-red-600">Total Result 3</span>
                <div className="flex gap-2">
                  <button className="h-9 px-4 bg-[#001C34] text-white text-xs font-bold rounded-lg shadow-sm">Go</button>
                  <button className="h-9 px-4 bg-[#1E293B] text-white text-xs font-bold rounded-lg shadow-sm whitespace-nowrap">Clear Filter</button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-6 pt-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-gray-500">Alias:</label>
                <select className="h-9 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>All</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-gray-500">Vehicle:</label>
                <select className="h-9 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>All</option>
                </select>
              </div>
              
              <div className="relative">
                 <input type="text" placeholder="Quick Search" className="h-9 pl-4 pr-10 border border-gray-200 rounded-full text-sm w-48 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-[#F8FAFC]" />
                 <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>

              <button className="h-9 px-4 bg-[#0F172A] text-white text-xs font-bold rounded-lg shadow-sm">More</button>
              
              <div className="ml-auto text-sm font-semibold text-gray-800 flex items-baseline gap-1">
                Total Revenue: <span className="text-lg font-bold">$(USD) {totalRevenue.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto border-t border-gray-100">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr>
                  <th colSpan="6" className="bg-[#F8FAFC] px-4 py-3 border-b border-r border-[#E2E8F0]">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-500 tracking-wider">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
                        BOOKING CONTROL
                      </div>
                      <div className="flex gap-1 text-gray-400">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6"/></svg>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
                      </div>
                    </div>
                  </th>
                  <th colSpan="3" className="bg-[#F8FAFC] px-4 py-3 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 tracking-wider">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      AIRPORT & FLIGHT
                    </div>
                  </th>
                </tr>
                <tr className="bg-white">
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Booking ID</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Priority</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Reservation</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Service</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-r border-gray-100 whitespace-nowrap">Date & Time</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Airport</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Terminal</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">Airline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking, idx) => {
                  const statusBg = (booking.dispatchStatus || booking.status) === "NO_SHOW" ? "bg-red-50" 
                    : (booking.dispatchStatus || booking.status) === "UNASSIGNED" ? "bg-orange-50/50" 
                    : (booking.dispatchStatus || booking.status) === "DONE" ? "bg-teal-50/50"
                    : (booking.dispatchStatus || booking.status) === "ASSIGNED" ? "bg-blue-50/50"
                    : "bg-green-50/30";

                  const statusColor = (booking.dispatchStatus || booking.status) === "NO_SHOW" ? "text-red-500" 
                    : (booking.dispatchStatus || booking.status) === "UNASSIGNED" ? "text-orange-500" 
                    : (booking.dispatchStatus || booking.status) === "DONE" ? "text-teal-600"
                    : (booking.dispatchStatus || booking.status) === "ASSIGNED" ? "text-blue-500"
                    : "text-green-500";

                  return (
                    <tr key={booking._id} className={`${statusBg} transition-colors hover:brightness-95`}>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-700">{booking.bookingId}</td>
                      <td className={`px-4 py-4 whitespace-nowrap text-[11px] font-bold tracking-wider uppercase ${statusColor}`}>
                        {booking.dispatchStatus || booking.status}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityStyle(booking.priority)}`}>
                          {booking.priority}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-[13px] text-gray-600 font-medium">
                        <div className="flex items-center gap-2">
                          <Briefcase size={14} className="text-gray-400" />
                          {booking.serviceType || "Connection"}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-[13px] text-gray-600 font-medium">
                        {booking.serviceType || "Ground Transportation"}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-[13px] text-gray-600 font-medium border-r border-[#E2E8F0]">
                        <div className="flex items-center gap-2">
                          <Lock size={14} className="text-gray-400" />
                          {booking.flight?.dateTime ? dayjstz(booking.flight.dateTime).format("YYYY-MM-DD HH:mm") : "-"}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-[13px] text-gray-600 font-medium">
                        <div className="flex items-center gap-2">
                          <svg width="14" height="14" className="text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                          {booking.flight?.airport?.code || "DEN"}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-[13px] text-gray-600 font-medium">
                        <div className="flex items-center gap-2">
                          <svg width="14" height="14" className="text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><circle cx="12" cy="14" r="4"/><line x1="12" y1="6" x2="12.01" y2="6"/></svg>
                          West B12
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-[13px] text-gray-600 font-medium">
                        <div className="flex items-center gap-2">
                          <svg width="14" height="14" className="text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                          {booking.flight?.airline || "American Airlines"}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 bg-white border-t border-gray-100 flex items-center mb-1">
             <div className="relative w-full h-1.5 bg-gray-200 rounded-full mx-4 overflow-hidden">
               <div className="absolute top-0 left-0 w-1/4 h-full bg-[#334155] rounded-full"></div>
             </div>
             <div className="flex gap-2 text-gray-400">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#334155]"><polygon points="15 3 21 9 15 15"/></svg>
             </div>
          </div>

        </div>

        {/* Right Column (Sidebars) */}
        <div className="w-full xl:w-[320px] 2xl:w-[350px] shrink-0 flex flex-col gap-6">
          
          {/* Live Activity Feed */}
          <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6 relative">
            <h3 className="text-lg font-bold text-[#001C34] mb-6">Live Activity Feed</h3>
            
            <div className="flex flex-col gap-6 relative">
              <div className="absolute left-[3px] top-2 bottom-8 w-[2px] bg-gradient-to-b from-gray-200 via-gray-200 to-transparent"></div>
              {ACTIVITY_FEED.map((item, idx) => (
                <div key={idx} className="flex gap-4 relative z-10">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    item.type === "success" ? "bg-teal-500 shadow-[0_0_0_4px_rgba(20,184,166,0.15)]" :
                    item.type === "warning" ? "bg-orange-500 shadow-[0_0_0_4px_rgba(249,115,22,0.15)]" :
                    item.type === "info" ? "bg-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.15)]" :
                    item.type === "error" ? "bg-red-500 shadow-[0_0_0_4px_rgba(239,68,68,0.15)]" :
                    "bg-[#001C34] shadow-[0_0_0_4px_rgba(0,28,52,0.1)]"
                  }`}></div>
                  <div>
                    <div className="text-[11px] font-bold text-gray-400 tracking-wide uppercase mb-1">{item.time}</div>
                    <div className="text-[13px] text-gray-700 font-medium leading-relaxed">{item.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Available Concierges */}
          <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-bold text-[#001C34] mb-6">Available Concierges</h3>
            
            <div className="flex flex-col gap-5">
              {AVAILABLE_CONCIERGES.map((person) => (
                <div key={person.id} className="flex items-center gap-3">
                  <div className="relative">
                    <img src={person.img} alt={person.name} className="w-10 h-10 rounded-full object-cover border border-gray-100" />
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 border-2 border-white rounded-full ${person.status === "online" ? "bg-green-500" : "bg-red-500"}`}></div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#001C34]">{person.name}</div>
                    <div className="text-[11px] text-gray-500 font-medium flex items-center gap-1.5 mt-0.5">
                      <Star size={11} className="text-amber-400 fill-amber-400" />
                      <span className="text-gray-700 font-bold">{person.rating}</span> Rating • {person.jobs} jobs
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
