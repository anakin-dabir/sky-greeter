import { useEffect, useState } from "react";
import { useResentInviteLinkMutation } from "@ui/api";
import { callApi } from "@ui/utils";

export function useResendInvite() {
  const [resentInvite, resentInviteSet] = useState("");
  const [resendInvite] = useResentInviteLinkMutation();
  async function resend(userId) {
    resentInviteSet(userId);
    await callApi(resendInvite, { userId }, { serverError: true, success: "Invitation has been sent to concierge" }, data => {});
  }

  useEffect(() => {
    let timer;
    if (resentInvite) {
      timer = setTimeout(() => {
        resentInviteSet("");
      }, 10000);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [resentInvite]);

  return { resend, resentInvite };
}
