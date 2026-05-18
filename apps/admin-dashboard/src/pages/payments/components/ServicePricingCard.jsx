import { Button, Tooltip } from "@ui/components";
import { MoreHorizontal, CheckCircle2, Pencil, Ban, Trash2 } from "lucide-react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { useCurrency } from "@ui/hooks";
import { cn } from "@ui/utils";

const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800";

export function ServicePricingCard({ service, onEdit, onPause, onDelete, onTogglePriority }) {
    const { formatCurrency } = useCurrency();
    const { id, name, description, features, totalTimeBooked, pricingType, amount, totalRevenue, currency, image, status, isPriority } = service;

    return (
        <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden flex flex-col shadow-sm">
            {/* Header Info */}
            <div className="bg-[#E2E8F0] p-4 flex justify-between items-center border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <div 
                        onClick={() => onTogglePriority?.(service, !isPriority)}
                        className={cn(
                            "w-5 h-5 rounded border-2 transition-all cursor-pointer flex items-center justify-center",
                            isPriority ? "bg-[#001C34] border-[#001C34]" : "border-gray-300 bg-white"
                        )}
                    >
                        {isPriority && (
                            <svg width="12" height="10" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                    </div>
                    <span className="text-sm font-semibold text-gray-700">Service</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${status === "Active" ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"
                    }`}>
                    {status}
                </span>
            </div>

            <div className="p-4">
                {/* Image Container */}
                <div className="relative h-48 overflow-hidden">
                    <img src={image || PLACEHOLDER_IMAGE} alt={name} className="w-full h-full object-cover rounded-t-[12px]" />
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-[#001C34]">{name}</h3>
                        <Dropdown placement="bottom-end">
                            <DropdownTrigger>
                                <button className="text-gray-400 hover:text-gray-600 outline-none">
                                    <MoreHorizontal size={20} />
                                </button>
                            </DropdownTrigger>
                            <DropdownMenu
                                aria-label="Service Actions"
                                classNames={{
                                    base: "p-2 min-w-[200px] bg-white rounded-2xl shadow-xl border border-gray-100",
                                }}
                            >
                                <DropdownItem
                                    key="edit"
                                    startContent={<Pencil size={18} />}
                                    onPress={() => onEdit(service)}
                                    className="h-12 px-4 rounded-xl text-[#001C34] font-bold hover:bg-[#F3F6F8]"
                                >
                                    Edit Pricing
                                </DropdownItem>
                                <DropdownItem
                                    key="edit-details"
                                    startContent={<Pencil size={18} className="text-blue-500" />}
                                    onPress={() => onEdit(service)}
                                    className="h-12 px-4 rounded-xl text-blue-600 font-bold hover:bg-blue-50"
                                >
                                    Edit Details
                                </DropdownItem>
                                <DropdownItem
                                    key="pause"
                                    startContent={<Ban size={18} />}
                                    onPress={() => onPause(service)}
                                    className="h-12 px-4 rounded-xl text-gray-500 font-bold hover:bg-[#F3F6F8]"
                                >
                                    Pause Service
                                </DropdownItem>
                                <DropdownItem
                                    key="delete"
                                    startContent={<Trash2 size={18} className="text-red-500" />}
                                    onPress={() => onDelete(service)}
                                    className="h-12 px-4 rounded-xl text-red-600 font-bold hover:bg-red-50"
                                >
                                    Delete Service
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </div>

                    <p className="text-sm text-gray-500 mb-6 line-clamp-2">
                        {description}
                    </p>

                    {/* Features List */}
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-8">
                        {features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs font-medium text-gray-700">
                                <CheckCircle2 size={14} className="text-orange-500" />
                                <span>{feature}</span>
                            </div>
                        ))}
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-4 pt-6 border-t border-gray-100 mt-auto">
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold mb-1">Total Time Booked</p>
                            <p className="text-sm font-bold text-[#001C34]">{totalTimeBooked}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold mb-1">Pricing Type</p>
                            <p className="text-sm font-bold text-[#001C34]">{pricingType}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 font-bold mb-1">Amount</p>
                            <p className="text-sm font-bold text-[#001C34]">{formatCurrency(amount, currency)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] text-gray-400 font-bold mb-1">Total Revenue</p>
                            <p className="text-sm font-bold text-[#001C34]">{formatCurrency(totalRevenue, currency)}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
