import About from "@/pages/about";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Blog from "@/pages/blog";
import Booking from "@/pages/booking";
import ComingSoon from "@/pages/ComingSoon";
import Contact from "@/pages/contact";
import Home from "@/pages/Home";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Arrival from "@/pages/services/Arrival";
import Departure from "@/pages/services/Departure";
import Connection from "@/pages/services/Connection";
import AccessibleServices from "@/pages/services/AccessibleServices";
import FastTrack from "@/pages/services/FastTrack";
// import FlightConnection from "@/pages/services/FlightConnection";
// import LuggageService from "@/pages/services/LuggageService";
// import MeetAndAssist from "@/pages/services/MeetAndAssist";
// import TravelAccessories from "@/pages/services/TravelAccessories";
import VIPLounge from "@/pages/services/VIPLounge";
import OurPartners from "@/pages/services/GroundTransportation/OurPartners";
import GroundTransportation from "@/pages/services/GroundTransportation";
import CarServicePartner from "@/pages/CarServicePartner";
import ConciergeApplication from "@/pages/concierge-application";
import Careers from "@/pages/careers";
import CurbsideCoordination from "@/pages/curbsideCoordiantion";
import CorporateTravel from "@/pages/CorporateTravel";
import { Navigate, Outlet, useRoutes } from "react-router";
import { BookingDetailsPage, Dashboard, DashboardBooking, DashboardOverviewPage, ProfilePage } from "@/pages/dashboard";
import { ChangePassword, ContactSupportPage, HelpCenterPage, Loader, SettingsPage } from "@ui/components";
import { useAuth, useSilentRefresh } from "@ui/hooks";
import { ConfirmAccountPage } from "@/pages/auth/confirm-account";
import { ThankYouPage } from "@/pages/booking/thank-you";
import { ActiveSessionsPage, ChatPage, EmptyChatState, Inbox, NotificationsPage, ResetPasswordPage, ForgotPasswordPage } from "@ui/pages";

export function MainRouter() {
  useSilentRefresh();
  const { isAuthenticated, loading } = useAuth();

  return useRoutes([
    { path: "/", element: <Home />, index: true },
    { path: "/comingSoon", element: <ComingSoon /> },
    { path: "/about", element: <About /> },
    { path: "/blog", element: <Blog /> },
    { path: "/contact", element: <Contact /> },
    { path: "/PrivacyPolicy", element: <PrivacyPolicy /> },
    { path: "/CarServicePartner", element: <CarServicePartner /> },
    { path: "/concierge-application", element: <ConciergeApplication /> },
    { path: "/careers", element: <Careers /> },
    { path: "/corporateTravel", element: <CorporateTravel /> },

    {
      path: "/services",
      children: [
        { path: "", element: <Navigate to="MeetAndAssist" /> },
        // { path: "MeetAndAssist", element: <MeetAndAssist /> },
        { path: "FastTrack", element: <FastTrack /> },
        { path: "VIPLounge", element: <VIPLounge /> },
        // { path: "LuggageService", element: <LuggageService /> },
        { path: "GroundTransportation", element: <GroundTransportation /> },
        // { path: "TravelAccessories", element: <TravelAccessories /> },
        { path: "CurbsideCoordination", element: <CurbsideCoordination /> },
        { path: "GroundTransportation/our-partners", element: <OurPartners /> },
        { path: "Arrival", element: <Arrival /> },
        { path: "FlightConnection", element: <Connection /> },
        { path: "Departure", element: <Departure /> },
        { path: "AccessibleServices", element: <AccessibleServices /> }
      ],
    },
    {
      path: "/",
      element: loading ? <Loader /> : <Outlet />,
      children: [
        {
          path: "/",
          element: isAuthenticated ? <Navigate to="/dashboard" /> : <Outlet />,
          children: [
            { path: "/login", element: <Login /> },
            { path: "/register", element: <Register /> },
            { path: "/forgot-password", element: <ForgotPasswordPage userDashboard authRole="user" /> },
            { path: "/reset-password/:token", element: <ResetPasswordPage userDashboard authRole="user" /> },
            { path: "/confirm-account/:token", element: <ConfirmAccountPage /> },
          ],
        },
        {
          path: "/booking",
          element: isAuthenticated ? <Outlet /> : <Login />,
          children: [
            { path: "/booking", element: <Booking /> },
            { path: "/booking/thank-you/:id", element: <ThankYouPage /> },
          ],
        },
        {
          path: "/dashboard",
          element: isAuthenticated ? <Dashboard /> : <Login />,
          children: [
            { path: "/dashboard", element: <DashboardOverviewPage /> },
            { path: "/dashboard/booking", element: <DashboardBooking /> },
            { path: "/dashboard/booking/:id", element: <BookingDetailsPage /> },
            { path: "/dashboard/profile", element: <ProfilePage /> },
            { path: "/dashboard/notifications", element: <NotificationsPage userDashboard /> },
            { path: "/dashboard/settings", element: <SettingsPage userDashboard /> },
            { path: "/dashboard/settings/help-center", element: <HelpCenterPage /> },
            { path: "/dashboard/settings/contact-support", element: <ContactSupportPage /> },
            { path: "/dashboard/settings/active-sessions", element: <ActiveSessionsPage /> },
            { path: "/dashboard/settings/change-password", element: <ChangePassword /> },
            {
              path: "/dashboard/chat",
              element: <Inbox userDashboard />,
              children: [
                { index: true, element: <EmptyChatState /> },
                { path: ":conversationId", element: <ChatPage userDashboard /> },
              ],
            },
          ],
        },
      ],
    },
  ]);
}
