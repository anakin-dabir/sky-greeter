import {
  useApprovePartnerApplicationMutation,
  useDeletePartnerApplicationMutation,
  useDenyPartnerApplicationMutation,
  useRequestModificationPartnerApplicationMutation,
} from "@ui/api";
import { callApi } from "@ui/utils";

export function useAction() {
  const [approve] = useApprovePartnerApplicationMutation();
  const [deny] = useDenyPartnerApplicationMutation();
  const [requestModification] = useRequestModificationPartnerApplicationMutation();
  const [deleteApplication] = useDeletePartnerApplicationMutation();
  const requestAction = {
    approve,
    deny,
    requestModification,
    delete: deleteApplication,
  };

  async function action(action, body, updateFn) {
    await callApi(requestAction[action], body, { success: "Application action success", serverError: true }, data => updateFn(data));
  }

  return { action };
}
