import { Tabs as HeroUiTabs, Tab } from "@heroui/react";
import { useState } from "react";

/**
 * @param {object} props
 * @param {string} props.defaultSelectedKey
 * @param {[Tab]} props.children
 */
export function Tabs({ defaultSelectedKey, children, selectedKey: propSelectedKey, onSelectionChange }) {
  const [internalSelectedKey, setInternalSelectedKey] = useState(defaultSelectedKey);

  const isControlled = propSelectedKey !== undefined;
  const selectedKey = isControlled ? propSelectedKey : internalSelectedKey;
  const handleSelectionChange = (key) => {
    if (onSelectionChange) {
      onSelectionChange(key);
    }
    if (!isControlled) {
      setInternalSelectedKey(key);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <HeroUiTabs
        classNames={{
          tabList: "bg-gray-100 p-1.5 rounded-full", // Update styling to match design (pill shape background)
          cursor: "bg-white shadow-sm rounded-full",
          tab: "h-9 px-6 text-sm font-medium text-gray-500 data-[selected=true]:text-[#001C34] transition-all",
          tabContent: "group-data-[selected=true]:text-[#001C34]"
        }}
        selectedKey={selectedKey}
        onSelectionChange={handleSelectionChange}
        aria-label="Tabs colors"
        radius="full"
        variant="light"
      >
        {children}
      </HeroUiTabs>
    </div>
  );
}

export { Tab };
