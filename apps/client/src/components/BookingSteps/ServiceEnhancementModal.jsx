import React from 'react';
import { Dialog, Transition, Switch } from '@headlessui/react';
import { Fragment } from 'react';
import { X } from 'lucide-react';
import { FaSuitcaseRolling, FaWheelchair, FaSmile, FaCoffee, FaCarAlt } from 'react-icons/fa';

const iconMap = {
    CHILD_TRAVEL_SUPPORT: <FaSmile className="text-gray-400 text-xl" />,
    EXTRA_SECURITY_FAST_TRACK: <FaSuitcaseRolling className="text-gray-400 text-xl" />,
    WHEELCHAIR_MOBILITY_ESCORT: <FaWheelchair className="text-gray-400 text-xl" />,
    AIRPORT_LOUNGE_ACCESS: <FaCoffee className="text-gray-400 text-xl" />,
    PRIVATE_BAGGAGE_PORTER: <FaSuitcaseRolling className="text-gray-400 text-xl" />,
    PRIVATE_SUV_LIMO_TRANSFER: <FaCarAlt className="text-gray-400 text-xl" />,
    UNACCOMPANIED_MINOR_ESCORT: <FaSmile className="text-gray-400 text-xl" />,
};

export default function ServiceEnhancementModal({ isOpen, onClose, selectedServices, onToggle, passengerCount = 1, services = [] }) {

    // Helper to check if a service is selected (handles both string and object formats)
    const isItemSelected = (key) => {
        return selectedServices.some(s => (typeof s === "object" ? s.key : s) === key);
    };

    const normalizedServices = services.map(service => ({
        key: service.key,
        name: service.label,
        price: Number(service.unitPrice || 0),
        type: service.pricingType === "PER_TRAVELER" ? 'per_traveler' : 'per_booking',
        description: service.pricingType === "PER_TRAVELER" ? 'Per traveler' : 'Per booking',
        icon: iconMap[service.key] || <FaSuitcaseRolling className="text-gray-400 text-xl" />
    }));

    const total = normalizedServices.reduce((acc, s) => {
        if (isItemSelected(s.key)) {
            return acc + (s.type === 'per_traveler' ? s.price * passengerCount : s.price);
        }
        return acc;
    }, 0);

    return (
        <Transition grow show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-[100]" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-[500px] transform overflow-hidden rounded-[24px] bg-white p-6 text-left align-middle shadow-2xl transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <Dialog.Title as="h3" className="text-[20px] font-bold text-[#001C34]">
                                            Enhance Your Service
                                        </Dialog.Title>
                                        <p className="text-[#4D4D4D] text-[14px] mt-0.5">Add optional services to your booking</p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-400"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="mt-6 max-h-[400px] overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                                    {normalizedServices.map((service) => {
                                        const isSelected = isItemSelected(service.key);
                                        return (
                                            <div
                                                key={service.key}
                                                className={`
                                                  relative flex items-center justify-between p-4 rounded-[18px] border transition-all duration-300
                                                  ${isSelected
                                                        ? 'bg-[#F0F7FF] border-[#47B0F3] shadow-sm'
                                                        : 'bg-white border-[#E2E8F0] hover:border-gray-300'}
                                                `}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`
                                                        w-11 h-11 rounded-full flex items-center justify-center shrink-0
                                                        ${isSelected ? 'bg-white shadow-sm' : 'bg-[#F1F5F9]'}
                                                    `}>
                                                        {React.cloneElement(service.icon, { className: 'text-gray-400 text-lg' })}
                                                    </div>
                                                    <div className="space-y-0.5">
                                                        <h4 className="text-[16px] font-bold text-[#001C34]">{service.name}</h4>
                                                        <p className="text-[13px] text-[#4D4D4D]">
                                                            {service.description} {service.type === 'per_traveler' ? `· ${passengerCount} travelers` : ''}
                                                        </p>
                                                        <p className="text-[14px] font-bold text-[#001C34]">
                                                            ${service.type === 'per_traveler' ? service.price * passengerCount : service.price}
                                                            {service.type === 'per_traveler' && passengerCount > 1 && (
                                                                <span className="text-[12px] font-normal text-gray-400 ml-1.5">
                                                                    (${service.price} × {passengerCount})
                                                                </span>
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>

                                                <Switch
                                                    checked={isSelected}
                                                    onChange={() => onToggle({ key: service.key, label: service.name })}
                                                    className={`${isSelected ? 'bg-[#001C34]' : 'bg-[#E2E8F0]'
                                                        } relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none`}
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className={`${isSelected ? 'translate-x-5' : 'translate-x-0'}
                                                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                                                    />
                                                </Switch>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-6 p-6 bg-[#F8FAFC] rounded-[20px] border border-[#E2E8F0] flex justify-between items-center">
                                    <div className="space-y-0.5">
                                        <h5 className="text-[18px] font-bold text-[#001C34]">Add-Ons Total</h5>
                                        <p className="text-[13px] text-[#4D4D4D]">{selectedServices.length} add-ons selected</p>
                                    </div>
                                    <div className="text-[20px] font-bold text-[#001C34]">
                                        ${total}
                                    </div>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
