import { useAppSelector } from "@/hooks";
import { Redirect } from "expo-router";
import React from "react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const user = useAppSelector(state => state.auth.user);
  const userExists = user && Object.keys(user).length > 0 && user._id;

  if (!userExists) {
    return <Redirect href="/auth/login" />;
  }

  return <>{children}</>;
}
