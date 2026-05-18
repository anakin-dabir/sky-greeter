import { Link } from "react-router";
import { Button, Container, CustomRowTable, EmptyContent, MainHeadingAndCTA, RootContainer, ShowChildren, Skeleton, ThemeButton, Tabs, Tab } from "../../components";
import { Check, Settings as SettingsIcon } from "lucide-react";
import { useGetNotificationsQuery, useGetUnreadCountQuery, useMarkAllReadMutation } from "../../api";
import { useInfiniteScrollPaginate, useUpdateRTKCache } from "../../hooks";
import { Notification } from "./components/Notification";
import { useSelector, useDispatch } from "react-redux";
import { callApi } from "../../utils";
import { updateUserReducer } from "../../store";
import { useMemo, useState } from "react";

export function NotificationsPage({ userDashboard = false }) {
  const notificationPreferencesPage = "/settings#notification-preferences";
  const user = useSelector(state => state.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("unread");

  const {
    items: visibleItems,
    pagination,
    isLoading,
  } = useInfiniteScrollPaginate(useGetNotificationsQuery, {
    limit: 10,
    lastReadAt,
    status: activeTab,
  });

  const { data } = useGetUnreadCountQuery({ lastReadAt });
  const [markAll, { isLoading: markAllReadLoading }] = useMarkAllReadMutation();
  const { updateCache } = useUpdateRTKCache();

  const markAllRead = async () => {
    await callApi(markAll, null, {}, userFromServer => {
      if (userFromServer) {
        dispatch(updateUserReducer(userFromServer));
        updateCache("getUnreadCount", { lastReadAt }, draft => {
          if (draft?.data?.unreadCount > 0) draft.data.unreadCount = 0;
        });
      }
    });
  };

  const unreadCount = data?.data?.unreadCount || 0;
  const filteredItems = useMemo(() => {
    if (!Array.isArray(visibleItems)) return [];
    if (activeTab === "unread") {
      return visibleItems.filter(item => {
        const beforeLastRead = lastReadAt && new Date(item?.createdAt) <= new Date(lastReadAt);
        return item?.read !== true && !beforeLastRead;
      });
    }
    return visibleItems.filter(item => item?.read === true || (lastReadAt && new Date(item?.createdAt) <= new Date(lastReadAt)));
  }, [visibleItems, activeTab, lastReadAt]);

  return (
    <RootContainer>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#001C34]">Notification</h1>
          <p className="text-[#374758] text-sm font-normal mt-1">Edit and set up your profile details</p>
        </div>
        <Button
          as={Link}
          to={userDashboard ? `/dashboard${notificationPreferencesPage}` : notificationPreferencesPage}
          className="w-fit bg-[#001C34] text-white text-[15px] font-medium h-11 px-6 rounded-full shadow-lg shadow-[#001C34]/20 flex items-center gap-2"
        >
          <SettingsIcon size={18} />
          Set Preferences
        </Button>
      </div>

      <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 min-h-[600px]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h2 className="text-xl font-bold text-[#001C34]">Notifications</h2>
            <p className="text-[14px] text-[#6B7280] font-medium mt-1">
              You have <span className="text-[#001C34] font-bold">{unreadCount}</span> unread notifications
            </p>
          </div>

          <Button
            onClick={markAllRead}
            loading={markAllReadLoading}
            variant="bordered"
            className="w-fit bg-white border border-gray-200 text-[#374758] text-[14px] font-semibold h-9 px-6 rounded-full hover:bg-gray-50 transition-colors"
          >
            Mark all as Read
          </Button>
        </div>

        <div className="mb-6">
          <Tabs defaultSelectedKey="unread" selectedKey={activeTab} onSelectionChange={setActiveTab}>
            <Tab key="unread" title="Unread" />
            <Tab key="read" title="Read" />
          </Tabs>
        </div>

        <CustomRowTable
          isLoading={isLoading}
          paginationType="cursor"
          pagination={pagination}
          nextLoader={<Skeleton loading className="h-24 p-4 w-full rounded-2xl mb-4" />}
          hideTopContent
          items={filteredItems}
          customRow={item => <Notification notification={item} isReadMode={activeTab === "read"} />}
          emptyContent={<EmptyContent heading="No notifications" description="We'll notify you when something important happens." />}
          className="border-0 p-0 shadow-none"
        />
      </div>
    </RootContainer>
  );
}
