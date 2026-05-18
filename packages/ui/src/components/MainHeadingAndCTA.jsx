import { Button, Tooltip } from "@heroui/react";
import { MoveLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { ShowChildren } from "./ShowChildren";

/**
 * @param {object} props
 * @param {string} props.heading
 * @param {string} props.description
 * @param {import("react").ReactNode} [props.button]
 * @param {boolean} [props.backButton]
 * @param {string | number} [props.backButtonHref]
 * @returns {import("react").ReactNode}
 */
export function MainHeadingAndCTA({ heading = "", description = "", button, backButton = false, backButtonHref = -1 }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between w-full ">
      <div className="flex sm:items-center gap-2">
        <ShowChildren ef={backButton}>
          <Tooltip closeDelay={0} content="Go Back" placement="bottom">
            <Button
              isIconOnly
              variant="ghost"
              className="h-8 rounded-xl bg-white border border-gray-200 text-gray-600"
              onPress={() => navigate(backButtonHref)}
            >
              <MoveLeft />
            </Button>
          </Tooltip>
        </ShowChildren>
        <div className="flex flex-col">
          <div className="text-[24px] font-[600] text-[#001C34]">{heading}</div>
          <div className="text-[16px] font-[400] text-[#344256]">{description}</div>
        </div>
      </div>

      {button && button}
    </div>
  );
}
