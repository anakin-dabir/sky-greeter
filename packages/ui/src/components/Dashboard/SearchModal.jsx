import { Modal } from "../Modal";
import { Search } from "lucide-react";
import { Input } from "@heroui/react";

export function SearchModal({ isOpen, onOpenChange, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      hideCloseIcon={true}
      size="2xl"
      classNames={{
        base: "bg-transparent shadow-none",
      }}
      hideButtons
    >
      <div className="bg-white rounded-2xl overflow-hidden p-2">
         <Input
            classNames={{
              base: "w-full h-12",
              mainWrapper: "h-full",
              input: "text-small",
              inputWrapper: "h-full font-normal text-default-500 bg-transparent shadow-none hover:bg-transparent",
            }}
            placeholder="Search..."
            size="lg"
            startContent={<Search size={22} className="text-default-400" />}
            type="search"
            autoFocus
          />
          <div className="min-h-[300px] p-4">
            <div className="text-center text-gray-400 mt-10">
                No recent searches
            </div>
          </div>
      </div>
    </Modal>
  );
}
