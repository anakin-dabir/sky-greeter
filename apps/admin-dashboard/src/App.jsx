import { Navigate, Outlet, useRoutes } from "react-router";
import { ChangePassword, ContactSupportPage, EditProfilePage, HelpCenterPage, Loader, SettingsPage } from "@ui/components";
import { useAuth, useSilentRefresh } from "@ui/hooks";
import {
  BookingAssignmentPage,
  CancellationRequestsPage,
  CustomerProfile,
  CustomersPage,
  Dashboard,
  DashboardBooking,
  ManageAdminsPage,
  ManageConciergesPage,
  OverviewPage,
  PaymentsPage,
  ProfilePage,
  AnalyticsPage,
  BookingsPage,
  BookingDetailsPage as DispatchBookingDetailsPage,
  ConciergeProfile,
  DispatchConciergeProfile,
} from "@/pages";
import PendingApprovalsPage from "@/pages/pending-approvals";
import AssignConciergePage from "./pages/assign-concierge";
import AssignConciergeStep2 from "./pages/assign-concierge/choose/[id]";
import AssignmentDetails from "./pages/assign-concierge/details/AssignmentDetails";
import AssignmentStatus from "./pages/assign-concierge/status/AssignmentStatus";
import ConciergeApplicationsPage from "@/pages/concierges/applications";
import ConciergeApplicationDetailsPage from "@/pages/concierges/applications/[id]";
import { PartnerApplicationsPage } from "@/pages/partner-applications";
import PartnerApplicationDetails from "./pages/partner-applications/components/PartnerApplicationDetails";
import { JobApplicationsPage } from "./pages/job-applications";
import JobDetails from "./pages/job-applications/components/JobDetails";
import { Auth } from "@/auth";
import { NotificationsPage, ActiveSessionsPage, ResetPasswordPage, Inbox, EmptyChatState, ChatPage, ForgotPasswordPage } from "@ui/pages";

export default function App() {
  useSilentRefresh();
  const { isAuthenticated, loading } = useAuth();

  return useRoutes([
    {
      path: "/",
      element: loading ? <Loader /> : <Outlet />,
      children: [
        {
          path: "/",
          element: isAuthenticated ? <Dashboard /> : <Auth />,
          children: [
            { path: "/", element: <OverviewPage /> },
            { path: "/bookings", element: <BookingsPage /> },
            { path: "/dispatch", element: <DashboardBooking /> },
            { path: "/dispatch/:id", element: <DispatchBookingDetailsPage /> },
            { path: "/dispatch/concierge/:id", element: <DispatchConciergeProfile /> },
            { path: "/pending", element: <PendingApprovalsPage /> },
            { path: "/booking/assign/:id", element: <BookingAssignmentPage /> },
            { path: "/assign-concierge", element: <AssignConciergePage /> },
            { path: "/assign-concierge/choose/:id", element: <AssignConciergeStep2 /> },
            { path: "/assign-concierge/details/:bookingId/:conciergeId", element: <AssignmentDetails /> },
            { path: "/assign-concierge/status/:bookingId/:conciergeId", element: <AssignmentStatus /> },
            { path: "/cancellation-requests", element: <CancellationRequestsPage /> },
            { path: "/customers", element: <CustomersPage /> },
            { path: "/customers/:id", element: <CustomerProfile /> },
            { path: "/payments", element: <PaymentsPage /> },
            { path: "/partner-applications", element: <PartnerApplicationsPage /> },
            { path: "/partner-applications/:id", element: <PartnerApplicationDetails /> },
            { path: "/job-applications", element: <JobApplicationsPage /> },
            { path: "/job-applications/:id", element: <JobDetails /> },
            { path: "/profile", element: <ProfilePage /> },
            { path: "/profile/edit", element: <EditProfilePage admin /> },
            { path: "/concierges", element: <ManageConciergesPage /> },
            { path: "/concierges/profile/:id", element: <ConciergeProfile /> },
            { path: "/concierges/applications", element: <ConciergeApplicationsPage /> },
            { path: "/concierges/applications/:id", element: <ConciergeApplicationDetailsPage /> },
            { path: "/manage-admins", element: <ManageAdminsPage /> },
            { path: "/settings", element: <SettingsPage /> },
            { path: "/settings/active-sessions", element: <ActiveSessionsPage /> },
            { path: "/settings/change-password", element: <ChangePassword /> },
            { path: "/settings/help-center", element: <HelpCenterPage /> },
            { path: "/settings/contact-support", element: <ContactSupportPage /> },
            { path: "/notifications", element: <NotificationsPage /> },
            { path: "/analytics", element: <AnalyticsPage /> },
            {
              path: "chat",
              element: <Inbox />,
              children: [
                { index: true, element: <EmptyChatState /> },
                { path: ":conversationId", element: <ChatPage /> },
              ],
            },
          ],
        },

        { path: "/forgot-password", element: isAuthenticated ? <Navigate to="/" /> : <ForgotPasswordPage authRole="admin" /> },
        { path: "/reset-password/:token", element: <ResetPasswordPage authRole="admin" /> },
      ],
    },
  ]);
}
