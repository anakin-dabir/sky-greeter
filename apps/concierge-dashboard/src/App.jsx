import { Navigate, Outlet, useRoutes } from "react-router";
import { ContactSupportPage, HelpCenterPage, Loader } from "@ui/components";
import { useAuth, useSilentRefresh } from "@ui/hooks";
import { ChatPage, EmptyChatState, ForgotPasswordPage, Inbox, NotificationsPage, ResetPasswordPage } from "@ui/pages";
import { Auth } from "@/auth";
import { ActiveSessions, AnalyticsPage, AssignmentDetailsPage, AssignmentsPage, ChangePassword, Dashboard, EditProfilePage, OverviewPage, PaymentsPage, ProfilePage, SettingsPage } from "@/pages";
import { TidioChatbot } from "@/components/TidioChatbot";

export default function App() {
  useSilentRefresh();
  const { isAuthenticated, loading } = useAuth();

  const routes = useRoutes([
    {
      path: "/",
      element: loading ? <Loader /> : <Outlet />,
      children: [
        {
          path: "/",
          element: isAuthenticated ? <Dashboard /> : <Auth />,
          children: [
            { path: "/", element: <OverviewPage /> },
            { path: "/assignments", element: <AssignmentsPage /> },
            { path: "/assignments/:id", element: <AssignmentDetailsPage /> },
            { path: "/analytics", element: <AnalyticsPage /> },
            { path: "/payments", element: <PaymentsPage /> },
            { path: "/profile", element: <ProfilePage /> },
            { path: "/profile/edit", element: <EditProfilePage /> },
            { path: "/notifications", element: <NotificationsPage /> },
            {
              path: "chat",
              element: <Inbox />,
              children: [
                { index: true, element: <EmptyChatState /> },
                { path: ":conversationId", element: <ChatPage /> },
              ],
            },

            { path: "/settings", element: <SettingsPage /> },
            { path: "/settings/change-password", element: <ChangePassword /> },
            { path: "/settings/active-sessions", element: <ActiveSessions /> },
            { path: "/settings/help-center", element: <HelpCenterPage /> },
            { path: "/settings/contact-support", element: <ContactSupportPage /> },
          ],
        },

        { path: "/forgot-password", element: isAuthenticated ? <Navigate to="/" /> : <ForgotPasswordPage authRole="concierge" /> },
        { path: "/reset-password/:token", element: <ResetPasswordPage authRole="concierge" /> },
      ],
    },
  ]);

  return (
    <>
      {routes}
      <TidioChatbot />
    </>
  );
}
