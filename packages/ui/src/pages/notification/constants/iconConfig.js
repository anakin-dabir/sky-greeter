import {
  // Shared
  AlertTriangle,
  Megaphone,
  MessageCircle,

  // Customer / Booking
  CalendarClock,
  CalendarCheck,
  UserCheck,
  Wallet,
  Tag,
  Heart,
  CreditCard,
  Info,

  // Concierge / Work
  Briefcase,
  ClipboardCheck,
  MessageSquare,
  DollarSign,
  Clock,

  // Admin / System
  CalendarPlus,
  AlertCircle,
  Activity,
  Terminal,
  Flag,
  XCircle,
} from "lucide-react";

export const NOTIFICATION_EVENT_LOOKUP = {
  // ---------------------
  // Updated to match Design
  // ---------------------
  
  // Payment
  paymentSuccess: {
    Icon: CreditCard,
    iconBackgroundClassName: "bg-emerald-50 text-emerald-600", // Green/Success
  },
  paymentFailed: {
    Icon: AlertTriangle,
    iconBackgroundClassName: "bg-red-50 text-red-600", // Red/Failure
  },

  // Booking
  bookingConfirmed: {
    Icon: CalendarCheck,
    iconBackgroundClassName: "bg-blue-50 text-blue-600", // Blue/Confirmed
  },
  bookingUpdates: {
    Icon: CalendarClock,
    iconBackgroundClassName: "bg-sky-50 text-sky-600",
  },
  
  // Offers
  specialOffer: {
    Icon: Heart,
    iconBackgroundClassName: "bg-gray-100/50 text-gray-500", // Gray/Neutral
  },
  offersAndPromos: {
    Icon: Tag,
    iconBackgroundClassName: "bg-rose-50 text-rose-600",
  },

  // System / Info
  upcomingService: {
    Icon: Info,
    iconBackgroundClassName: "bg-orange-50 text-orange-600", // Orange/Warning
  },
  systemAlerts: {
    Icon: AlertTriangle,
    iconBackgroundClassName: "bg-amber-50 text-amber-600", 
  },
};
