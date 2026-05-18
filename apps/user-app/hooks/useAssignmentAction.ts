import { useState } from "react";
import { useAssignmentActionMutation } from "@/api";
import { useUpdateRTKCache } from "./useUpdateRTKCache";
import { callApi } from "@/utils";
import { useRouter } from "expo-router";

export type AssignmentActionType = "accept" | "reject" | "cancel" | "complete";

interface UseAssignmentActionProps {
  bookingId: string;
  queryArgs?: any;
  localQueryArgs?: any;
  payload?: Record<string, any>;
  callbackFn?: () => void;
}

interface UseAssignmentActionReturn {
  assignmentAction: (action: AssignmentActionType) => Promise<void>;
  assignmentLoading: (action: AssignmentActionType) => boolean;
  lock: boolean;
}

export function useAssignmentAction({ bookingId, queryArgs, localQueryArgs, payload, callbackFn }: UseAssignmentActionProps): UseAssignmentActionReturn {
  const router = useRouter();
  const { updateCache } = useUpdateRTKCache();

  const [actionFn, { isLoading }] = useAssignmentActionMutation();

  const [currAction, currActionSet] = useState<AssignmentActionType | false>(false);
  const [lock, lockSet] = useState(false);

  const assignmentAction = async (action: AssignmentActionType) => {
    currActionSet(action);
    lockSet(true);

    await callApi(
      actionFn,
      { bookingId, action, ...payload },
      { serverSuccess: true, serverError: true },
      (data: any) => {
        if (queryArgs) {
          updateCache("getBookings", queryArgs, { remove: bookingId });
        }

        if (localQueryArgs) {
          updateCache("getBookingById", localQueryArgs, {
            update: { _id: bookingId, ...data },
          });

          if (action === "cancel" || action === "reject") {
            lockSet(true);
            router.replace("/dashboard/bookings" as any);
          }
        }
      },
      () => {
        currActionSet(false);
        lockSet(false);
        if (callbackFn) callbackFn();
      }
    );
  };

  return {
    assignmentAction,
    assignmentLoading: (action: AssignmentActionType) => currAction === action && isLoading,
    lock,
  };
}
