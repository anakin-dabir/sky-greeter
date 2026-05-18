import { useState, Fragment } from "react";
import { Outlet, NavLink, useParams } from "react-router";
import { Badge, Spinner } from "@heroui/react";
import { useGetInboxQuery } from "../../api";
import { useSelector } from "react-redux";
import { SearchIcon } from "lucide-react";
import { Divider, EmptyContent, Input, UserAvatar } from "../../components";
import { useInfiniteScrollPaginate, useStartChat, useUpdateRTKCache } from "../../hooks";
import { useDayjs } from "../../lib";

export function Inbox({ userDashboard }) {
  const myUserId = useSelector(state => state.auth.user._id);

  const { items: inbox, pagination, isLoading } = useInfiniteScrollPaginate(useGetInboxQuery, { limit: 10 });

  const [search, setSearch] = useState("");
  const { goToChat } = useStartChat();

  const filteredInbox = inbox.filter(c =>
    c.participants
      ?.find(p => (p._id || p) !== myUserId)
      ?.firstName.toLowerCase()
      .includes(search.toLowerCase())
  );

  const { smartFormat } = useDayjs();

  const { conversationId } = useParams();
  const isChatOpen = !!conversationId;

  return (
    <div className="flex items-start gap-4 h-[calc(100vh-120px)]">
      <div
        className={`flex flex-col bg-white rounded-xl border border-gray-200 h-full overflow-hidden relative shrink-0 max-lg:w-full lg:w-1/3 ${
          isChatOpen && "max-lg:!hidden"
        } max-sm:p-4 sm:px-6 sm:py-8 gap-6`}
      >
        <div className="flex flex-col gap-4">
          <div className="text-xl font-semibold text-gray-800">Messages</div>
          <Input
            placeholder="Search..."
            size="sm"
            startContent={<SearchIcon size={20} className="text-gray-600" />}
            value={search}
            onValueChange={setSearch}
            className="h-11!"
          />
        </div>

        <div className="flex-1 flex flex-col gap-2 overflow-y-auto custom-scroll">
          {isLoading ? (
            <div className="flex items-center justify-center flex-1">
              <Spinner />
            </div>
          ) : filteredInbox?.length ? (
            filteredInbox?.map((chat, index, arr) => {
              const otherUser = chat.participants.find(p => p._id !== myUserId);
              const unreadCount = chat.unreadCounts?.[myUserId] || 0;

              return (
                <Fragment key={chat._id}>
                  <NavLink
                    key={chat._id}
                    to={conversationId === chat._id ? undefined : (userDashboard ? "/dashboard" : "") + `/chat/${chat._id}`}
                    onClick={e => {
                      if (conversationId === chat._id) {
                        e.preventDefault();
                        return;
                      }
                      goToChat({ conversationId: chat._id, data: chat });
                    }}
                    className={({ isActive }) => `
                     rounded-xl flex items-center gap-3 p-4 cursor-pointer transition-colors border-l-4
                    ${isActive ? "bg-primary-50 border-primary" : "border-transparent hover:bg-default-100"}
                  `}
                  >
                    <Badge content={unreadCount} color="danger" isInvisible={unreadCount === 0}>
                      <UserAvatar user={otherUser} />
                    </Badge>

                    <div className="flex-1 overflow-hidden">
                      <div className="flex justify-between">
                        <span className="font-semibold">{otherUser?.firstName}</span>
                        <span className="text-xs text-default-400">
                          {chat.lastMessage?.createdAt ? smartFormat(chat.lastMessage?.createdAt) : "Tap to chat"}
                        </span>
                      </div>
                      <p className={`text-sm truncate ${unreadCount > 0 ? "font-bold" : "text-default-500"}`}>{chat.lastMessage?.content}</p>
                    </div>
                  </NavLink>

                  {index !== arr?.length - 1 && (
                    <div className="px-2">
                      <Divider className="bg-gray-200" />
                    </div>
                  )}
                </Fragment>
              );
            })
          ) : (
            <EmptyContent description="No Chats Here" containerClassName="my-auto" />
          )}
        </div>
      </div>

      <Outlet />
    </div>
  );
}

export * from "./components/ChatManager";
