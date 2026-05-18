import { useNavigate } from "react-router";
import { useState } from "react";
import { useAssignmentActionMutation } from "@ui/api";
import { useUpdateRTKCache } from "@ui/hooks";
import { callApi } from "@ui/utils";

/**
 * @typedef {"accept" | "reject" | "start" | "cancel" | "complete"} Action
 * @returns {{
 *  assignmentAction: (action: Action) => any;
 *  assignmentLoading: (action: Action) => boolean;
 *  lock: boolean
 * }}
 */
export function useAssignmentAction({ bookingId, queryArgs, localQueryArgs, payload, callbackFn }) {
  const navigate = useNavigate();
  const { updateCache } = useUpdateRTKCache();

  const [actionFn, { isLoading }] = useAssignmentActionMutation();
  const [currAction, currActionSet] = useState(false);
  const [lock, lockSet] = useState(false);

  /** @param {Action} action */
  const assignmentAction = async action => {
    currActionSet(action);
    lockSet(true);

    await callApi(
      actionFn,
      { bookingId, action, ...payload },
      { serverSuccess: true, serverError: true },
      data => {
        if (queryArgs) updateCache("getBookings", queryArgs, { remove: bookingId });
        if (localQueryArgs) {
          updateCache("getBookingById", localQueryArgs, { update: { _id: bookingId, ...data } });
          if (action === "cancel" || action === "reject") {
            lockSet(true);
            navigate("/assignments", { replace: true });
          }
        }
      },
      () => {
        currActionSet(false);
        lockSet(false);
        callbackFn?.();
      }
    );
  };

  return {
    assignmentAction,
    assignmentLoading: action => currAction === action && isLoading,
    lock,
  };
}
