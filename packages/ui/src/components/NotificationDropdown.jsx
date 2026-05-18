import { Badge, Button, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { Bell } from "lucide-react";
import { useState } from "react";

export const NotificationDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger>
        <button className="flex items-center gap-2 px-2 pt-1">
          <Badge color="danger" className="bg-red-600 items-center" content="">
            <Bell size={22} />
          </Badge>
        </button>
      </PopoverTrigger>

      <PopoverContent className="p-0 w-80">
        <div className="flex flex-col max-h-96 overflow-y-auto">
          <div>THis is a notification</div>
          {/* {notifications.map(notif => (
            <NotificationItem
              key={notif._id}
              notification={notif}
              markAsRead={markAsRead}
              onClose={() => setIsOpen(false)} // Pass close handler
            />
          ))} */}
        </div>
      </PopoverContent>
    </Popover>
  );
};
