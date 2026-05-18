import { ReactNode } from "react";
import { useRole } from "@/hooks/useRole";
import { ROLES } from "@/types";

interface Props {
  children: ReactNode;
  allowed: ROLES;
  fallback?: ReactNode;
}

export function RoleGate({ children, allowed, fallback = null }: Props) {
  const { is } = useRole();

  if (is(allowed)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}
