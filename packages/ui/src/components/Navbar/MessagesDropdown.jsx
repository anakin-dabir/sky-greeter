import { NavLink, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { Fragment } from "react";
import { useStartChat } from "../../hooks";
import { UserAvatar } from "../UserAvatar";
import { useDayjs } from "../../lib";


export function MessagesDropdown({ to = "/chat", onClose, filteredInbox, isLoading: propLoading, userDashboard = false }) {
  const myUserId = useSelector(state => state.auth.user._id);
  const navigate = useNavigate();
  const { goToChat } = useStartChat();
  const { smartFormat } = useDayjs();

  const isLoading = propLoading;
  const messages = filteredInbox || [];

  return (
    <div className="dropdown-panel w-[400px] bg-white  border border-gray-200  shadow-xl rounded-2xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-xl text-gray-900">Messages</h3>
        <button className="text-gray-400 hover:text-gray-600">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5 12H5.01M12 12H12.01M19 12H19.01M6 12C6 12.5523 5.55228 13 5 13C4.44772 13 4 12.5523 4 12C4 11.4477 4.44772 11 5 11C5.55228 11 6 11.4477 6 12ZM13 12C13 12.5523 12.5523 13 12 13C11.4477 13 11 12.5523 11 12C11 11.4477 11.4477 11 12 11C12.5523 11 13 11.4477 13 12ZM20 12C20 12.5523 19.5523 13 19 13C18.4477 13 18 12.5523 18 12C18 11.4477 18.4477 11 19 11C19.5523 11 20 11.4477 20 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        </button>
      </div>

      <div className="max-h-[350px] overflow-y-auto custom-scroll flex flex-col gap-0">
        {isLoading ? (
          <div className="py-4 text-center text-gray-500">Loading...</div>
        ) : messages?.length ? (
          <>
            {messages?.map((chat, index, arr) => {
              const otherUser = chat.participants?.find(p => (p._id || p) !== myUserId);
              const unreadCount = chat.unreadCounts?.[myUserId] || 0;

              return (
                <Fragment key={chat._id}>
                  <NavLink
                    key={chat._id}
                    to={(userDashboard ? "/dashboard" : "") + `/chat/${chat._id}`}
                    onClick={e => {
                      goToChat({ conversationId: chat._id, data: chat });
                      onClose();
                    }}
                    className={`flex items-start gap-4 py-4 cursor-pointer transition-colors border-b border-gray-100 last:border-none hover:bg-gray-50 rounded-xl px-2`}
                  >
                    <div className="shrink-0 relative">
                        <UserAvatar user={otherUser} size="lg" className="w-12 h-12 text-lg" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-gray-900 text-base">{otherUser?.firstName} {otherUser?.lastName}</span>
                        <span className="text-xs text-gray-400 shrink-0 whitespace-nowrap">
                          {smartFormat(chat.lastMessage?.createdAt)}
                        </span>
                      </div>
                      <div className="flex justify-between items-start">
                        <p className={`text-sm truncate pr-2 ${unreadCount > 0 ? "text-gray-900 font-medium" : "text-gray-500"}`}>{chat.lastMessage?.content}</p>
                        {unreadCount > 0 && (
                            <div className="w-2.5 h-2.5 bg-red-500 rounded-full shrink-0 mt-1.5" />
                        )}
                      </div>
                    </div>
                  </NavLink>
                </Fragment>
              );
            })}
          </>
        ) : (
          <div className="text-sm text-gray-500 text-center py-8">No Messages Here yet</div>
        )}
      </div>

      <div className="w-full mt-6">
        <button
          onClick={() => {
            if (typeof onClose === "function") onClose();
            navigate(to);
          }}
          className="w-full py-3.5 bg-[#0A1629] text-white rounded-2xl font-medium hover:bg-[#0A1629]/90 transition-colors"
        >
          Show All Messages
        </button>
      </div>
    </div>
  );
}
