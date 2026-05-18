import { Button as HeroUiButton, cn, Modal as HeroUiModal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@heroui/react";
import { X } from "lucide-react";
import { ThemeButton } from "../ThemeButton";

/**
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {(isOpen: boolean) => void} props.onOpenChange
 * @param {"xs" | "sm" | "md" | "lg" | "xl" | "full" | "2xl" | "3xl" | "4xl" | "5xl"} [props.size]
 * @param {string} [props.heading]
 * @param {string} [props.headingClassName]
 * @param {string} [props.headerSectionClassName]
 * @param {string} [props.contentContinerClassName]
 * @param {boolean} [props.hideButtons]
 * @param {boolean} [props.hideCloseIcon]
 * @param {string} [props.confirmButtonClassName]
 * @param {string} [props.confirmButtonText]
 * @param {boolean} [props.confirmButtonLoading]
 * @param {boolean} [props.confirmButtonDisabled]
 * @param {boolean} [props.stopDismissing]
 * @param {() => void} [props.iconButtonCallback]
 * @param {() => void} [props.confirmButtonCallback]
 * @param {() => void} [props.cancelButtonCallback]
 * @param {import("react").ReactNode} [props.customButtons]
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactNode}
 */
export function Modal({
  isOpen,
  onOpenChange,
  children,
  size = "lg",
  heading = "",
  headingClassName,
  hideCloseIcon = false,
  contentContinerClassName = "",
  iconButtonCallback,
  cancelButtonCallback,
  confirmButtonCallback,
  confirmButtonLoading,
  confirmButtonDisabled,
  confirmButtonClassName = "",
  confirmButtonText = "Confirm",
  customButtons,
  hideButtons = false,
  headerSectionClassName = "",
  stopDismissing = false,
  className = "",
  scrollBehavior = "inside",
}) {
  return (
    <HeroUiModal
      isDismissable={!confirmButtonLoading && !stopDismissing}
      hideCloseButton
      isOpen={isOpen}
      size={size}
      onOpenChange={onOpenChange}
      placement="center"
      scrollBehavior={scrollBehavior}
      classNames={{ base: cn("rounded-xl custom-scroll", className) }}
    >
      <ModalContent className="gap-6 p-6 *:p-0!">
        {onClose => (
          <>
            <div hidden={!heading && hideCloseIcon} className={cn("flex items-center justify-between", headerSectionClassName)}>
              <ModalHeader hidden={!heading} className={cn("p-0 text-2xl text-gray-800", headingClassName)}>
                {heading}
              </ModalHeader>
              <HeroUiButton
                onPress={() => {
                  iconButtonCallback ? iconButtonCallback() : onClose();
                }}
                hidden={hideCloseIcon}
                isIconOnly
                size="md"
                className="rounded-full ml-auto"
                variant="light"
              >
                <X size={20} />
              </HeroUiButton>
            </div>

            <ModalBody className={cn("custom-scroll", contentContinerClassName)}>{children}</ModalBody>
            <ModalFooter className={cn("items-center flex! max-xs:flex-col!")} hidden={hideButtons}>
              {customButtons ? (
                customButtons
              ) : (
                <>
                  <HeroUiButton
                    size="lg"
                    color="danger"
                    variant="light"
                    className="bg-white text-danger rounded-full"
                    onPress={() => {
                      cancelButtonCallback?.();
                      onClose();
                    }}
                  >
                    Close
                  </HeroUiButton>
                  <ThemeButton
                    size="lg"
                    className={cn("w-fit", confirmButtonClassName)}
                    onPress={confirmButtonCallback}
                    loading={confirmButtonLoading}
                    disabled={confirmButtonDisabled}
                  >
                    {confirmButtonText}
                  </ThemeButton>
                </>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </HeroUiModal>
  );
}
