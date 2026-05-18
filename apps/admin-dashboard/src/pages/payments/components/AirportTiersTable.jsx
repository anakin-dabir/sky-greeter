import React, { useState, useMemo } from "react";
import { Plus, Edit3, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Switch, Checkbox } from "@heroui/react";
import { AirportTierModal } from "./AirportTierModal";
import { useGetPricingPolicyQuery, useUpsertAirportTierMutation } from "@ui/api";
import { callApi } from "@ui/utils";

export function AirportTiersTable() {
    const [modalState, setModalState] = useState({ isOpen: false, mode: "add", airport: null });
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(8);

    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [upsertAirportTier] = useUpsertAirportTierMutation();
    
    const policy = policyData?.data;
    const airportMappings = policy?.airportTierMappings || [];
    const airportMultipliers = policy?.airportTierMultipliers || {};
    const airportOverrides = policy?.airportOverrides || [];

    // Transform API data to table format
    const airportsData = useMemo(() => {
        const overrideMap = new Map(airportOverrides.map(item => [item.airportCode, item]));
        return airportMappings.map(mapping => ({
            code: mapping.airportCode,
            tierKey: mapping.tier,
            tier: mapping.tier.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
            multiplier: airportMultipliers[mapping.tier] || 1,
            name: overrideMap.get(mapping.airportCode)?.airportName || mapping.airportCode,
            location: [overrideMap.get(mapping.airportCode)?.city, overrideMap.get(mapping.airportCode)?.state, overrideMap.get(mapping.airportCode)?.country].filter(Boolean).join(", ") || "-",
            country: overrideMap.get(mapping.airportCode)?.country || "",
            state: overrideMap.get(mapping.airportCode)?.state || "",
            city: overrideMap.get(mapping.airportCode)?.city || "",
            fastTrack: Boolean(overrideMap.get(mapping.airportCode)?.fastTrack),
            privateTerminal: Boolean(overrideMap.get(mapping.airportCode)?.privateTerminal),
        }));
    }, [airportMappings, airportMultipliers, airportOverrides]);

    const paginatedData = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return airportsData.slice(start, start + rowsPerPage);
    }, [airportsData, page, rowsPerPage]);

    const totalPages = Math.ceil(airportsData.length / rowsPerPage);

    const handleAdd = () => setModalState({ isOpen: true, mode: "add", airport: null });
    const handleEdit = (airport) => setModalState({ isOpen: true, mode: "edit", airport });
    const handleClose = () => setModalState({ ...modalState, isOpen: false });

    const handleToggleFastTrack = async (airportCode, value) => {
        const airport = airportsData.find(item => item.code === airportCode);
        if (!airport) return;
        await callApi(upsertAirportTier, {
            airportCode,
            airportName: airport.name,
            country: airport.country,
            state: airport.state,
            city: airport.city,
            tier: airport.tierKey,
            multiplier: Number(airport.multiplier || 1),
            fastTrack: value,
            privateTerminal: airport.privateTerminal,
        }, { serverError: true });
    };

    const handleTogglePrivateTerminal = async (airportCode, value) => {
        const airport = airportsData.find(item => item.code === airportCode);
        if (!airport) return;
        await callApi(upsertAirportTier, {
            airportCode,
            airportName: airport.name,
            country: airport.country,
            state: airport.state,
            city: airport.city,
            tier: airport.tierKey,
            multiplier: Number(airport.multiplier || 1),
            fastTrack: airport.fastTrack,
            privateTerminal: value,
        }, { serverError: true });
    };

    if (isLoading) {
        return (
            <div className="w-full flex items-center justify-center py-20">
                <div className="text-gray-400">Loading airport tiers...</div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="overflow-x-auto border border-gray-100 rounded-[12px] mb-8">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead>
                        <tr className="bg-[#F8FAFC] border-b border-gray-100">
                            <th className="px-6 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                <div className="flex items-center gap-3">
                                    <Checkbox size="sm" classNames={{ wrapper: "rounded-md" }} />
                                    AIRPORT
                                </div>
                            </th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider">CODE</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">TIER</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">MULTIPLIER</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">FAST TRACK</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">PRIVATE TERMINAL</th>
                            <th className="px-6 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-right">
                                <div className="flex items-center justify-end gap-2">
                                    ACTIONS
                                    <button
                                        onClick={handleAdd}
                                        className="p-1.5 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {paginatedData.map((airport, index) => (
                            <tr key={airport.code} className="hover:bg-gray-50/50 transition-colors group">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <Checkbox size="sm" classNames={{ wrapper: "rounded-md" }} />
                                        <div className="whitespace-nowrap overflow-hidden">
                                            <p className="text-[12px] font-bold text-[#001C34] mb-0.5">{airport.name}</p>
                                            <p className="text-[10px] text-[#64748B] font-medium">{airport.location}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-5 whitespace-nowrap">
                                    <span className="px-3 py-1 bg-white border border-[#E2E8F0] rounded-[8px] text-[11px] font-bold text-[#64748B] shadow-sm">
                                        {airport.code}
                                    </span>
                                </td>
                                <td className="px-4 py-5 text-center whitespace-nowrap">
                                    <span className={`px-4 py-1.5 rounded-[8px] text-[11px] font-[400] tracking-tight border ${airport.tier === 'Tier 1' ? 'bg-[#FAE2FF] text-[#6D3179] border-[#ECC9F4]' :
                                        airport.tier === 'Tier 2' ? 'bg-[#EDF7FE] text-[#398DC2] border-[#C6E7FB]' :
                                            'bg-[#E6E8E9] text-[#344256] border-[#D9DDDE] shadow-sm'
                                        }`}>
                                        {airport.tier}
                                    </span>
                                </td>
                                <td className="px-4 py-5 text-center whitespace-nowrap">
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="h-9 w-20 bg-[#F1F5F9] rounded-[8px] flex items-center justify-center text-[12px] font-bold text-[#001C34] border border-[#E2E8F0]">
                                            {airport.multiplier}
                                        </div>
                                        <span className="text-[12px] font-medium text-[#64748B]">X</span>
                                    </div>
                                </td>
                                <td className="px-4 py-5 text-center">
                                    <div className="flex justify-center">
                                        <Switch
                                            isSelected={airport.fastTrack}
                                            onValueChange={(value) => handleToggleFastTrack(airport.code, value)}
                                            size="sm"
                                            classNames={{
                                                wrapper: "group-data-[selected=true]:bg-[#001C34] bg-[#E2E8F0]",
                                                thumb: "group-data-[selected=true]:bg-[#FFFFFF] bg-[#001A24]"
                                            }}
                                        />
                                    </div>
                                </td>
                                <td className="px-4 py-5 text-center">
                                    <div className="flex justify-center">
                                        <Switch
                                            isSelected={airport.privateTerminal}
                                            onValueChange={(value) => handleTogglePrivateTerminal(airport.code, value)}
                                            size="sm"
                                            classNames={{
                                                wrapper: "group-data-[selected=true]:bg-[#001C34] bg-[#E2E8F0]",
                                                thumb: "group-data-[selected=true]:bg-[#FFFFFF] bg-[#001A24]"
                                            }}
                                        />
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <button
                                        onClick={() => handleEdit(airport)}
                                        className="p-2 text-gray-400 hover:text-[#3B82F6] hover:bg-[#EFF6FF] rounded-xl transition-all"
                                    >
                                        <Edit3 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="py-8 border-t border-gray-100 bg-white flex flex-nowrap items-center justify-between gap-12 overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="text-[14px] text-[#64748B] font-bold">Rows per Page</span>
                    <div className="relative">
                        <select 
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="appearance-none h-12 pl-5 pr-12 bg-white border border-gray-200 rounded-[8px] text-[14px] font-bold text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#3B82F6] transition-all cursor-pointer"
                        >
                            <option>8</option>
                            <option>10</option>
                            <option>20</option>
                        </select>
                        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                    <button 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="h-12 px-8 flex items-center gap-2 bg-white border border-gray-200 rounded-[8px] text-[14px] font-bold text-[#64748B] hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft size={18} />
                        Prev
                    </button>
                    <div className="flex items-center gap-2">
                        {[...Array(Math.min(5, totalPages))].map((_, i) => {
                            const pageNum = i + 1;
                            return (
                                <button 
                                    key={pageNum}
                                    onClick={() => setPage(pageNum)}
                                    className={`h-12 w-16 flex items-center justify-center rounded-[8px] text-[14px] font-bold transition-all ${
                                        page === pageNum 
                                            ? 'bg-[#F1F5F9] text-[#001C34] shadow-sm' 
                                            : 'text-[#64748B] hover:bg-gray-50'
                                    }`}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                        {totalPages > 5 && (
                            <>
                                <span className="px-4 text-gray-400 font-bold text-[14px]">...</span>
                                <button 
                                    onClick={() => setPage(totalPages)}
                                    className="h-12 w-16 flex items-center justify-center text-[#64748B] font-bold hover:bg-gray-50 rounded-[8px] transition-all"
                                >
                                    {totalPages}
                                </button>
                            </>
                        )}
                    </div>
                    <button 
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="h-12 px-8 flex items-center gap-2 bg-white border border-gray-200 rounded-[8px] text-[14px] font-bold text-[#64748B] hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                        <ChevronRight size={18} />
                    </button>
                </div>

                <div className="flex items-center gap-8 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <span className="text-[14px] text-[#64748B] font-bold">Go to Page</span>
                        <input 
                            type="number" 
                            min="1"
                            max={totalPages}
                            value={page}
                            onChange={(e) => {
                                const val = Number(e.target.value);
                                if (val >= 1 && val <= totalPages) setPage(val);
                            }}
                            className="w-16 h-12 bg-white border border-gray-200 rounded-[8px] text-center text-[14px] font-bold text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#3B82F6] transition-all" 
                        />
                    </div>
                    <span className="text-[14px] text-[#64748B] font-bold ml-2">
                        Showing {((page - 1) * rowsPerPage) + 1} - {Math.min(page * rowsPerPage, airportsData.length)} of {airportsData.length}
                    </span>
                </div>
            </div>

            <AirportTierModal
                isOpen={modalState.isOpen}
                onClose={handleClose}
                mode={modalState.mode}
                airport={modalState.airport}
            />
        </div>
    );
}
