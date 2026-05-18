import { USER_ROLES } from "@config/config/roles.config";
import { useMemo } from "react";
import { useAppSelector } from "./redux";
import { ROLES } from "@/types";

export function useRole() {
  const user = useAppSelector(state => state.auth.user);
  const role = user?.role as ROLES;

  const roleChecks = useMemo(() => {
    return {
      isCustomer: role === USER_ROLES.CUSTOMER,
      isConcierge: role === USER_ROLES.CONCIERGE,
      role: role,
      allow: (allowedRoles: ROLES[]) => {
        if (!role) return false;
        return allowedRoles.includes(role);
      },

      is: (specificRole: ROLES) => role === specificRole,
      exists: !!role,
    };
  }, [role]);

  return roleChecks;
}
