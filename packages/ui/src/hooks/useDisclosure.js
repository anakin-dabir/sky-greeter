import { useDisclosure as useHeroDisclosure } from "@heroui/react";

export function useDisclosure() {
  const { isOpen, onOpen, onClose, onOpenChange } = useHeroDisclosure();

  return { isOpen, onOpen, onClose, onOpenChange };
}
