import { Dropdown, DropdownTrigger, DropdownMenu as HeroUiDropdownMenu, DropdownSection, DropdownItem } from "@heroui/react";
import { ShowChildren } from "./ShowChildren";

/**
 * @param {{
 *  dropdownTrigger: import("react").ReactElement;
 *  children: import("react").ReactElement;
 * }} param0
 * @returns
 */

export function DropdownMenu({ dropdownTrigger, children }) {
  return (
    <ShowChildren ef={dropdownTrigger && children}>
      <Dropdown shouldBlockScroll={false}>
        <DropdownTrigger>{dropdownTrigger}</DropdownTrigger>
        <HeroUiDropdownMenu aria-label="Dropdown menu" variant="flat">
          {children}
        </HeroUiDropdownMenu>
      </Dropdown>
    </ShowChildren>
  );
}

export { DropdownItem, DropdownSection };
