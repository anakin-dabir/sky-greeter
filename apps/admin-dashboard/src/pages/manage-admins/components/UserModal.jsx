import { ControlledInput, Select, Row, Button } from "@ui/components";
import { emailRule, extractModifiedFields, requiredValidation, useFormValidation } from "@ui/rhf";
import { Controller } from "react-hook-form";
import { useEffect } from "react";
import { useCreateUserMutation, useUpdateUserMutation, useDeleteUserMutation } from "@ui/api";
import { callApi } from "@ui/utils";
import { useUpdateRTKCache } from "@ui/hooks";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/react";
import { User, Mail, Shield, MessageSquare, X, Users, Phone } from "lucide-react";

export function UserModal({ isOpen, onOpenChange, edit, queryArgs, viewOnly = false }) {
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const { updateCache } = useUpdateRTKCache();

  const { control, resetForm, handleSubmit, isSubmitting, dirtyFields, isDirty } = useFormValidation({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNo: "",
      role: "",
      profile: { bio: "" },
    },
    onSubmit: async values => {
      const fn = edit ? updateUser : createUser;
      const modified = extractModifiedFields(values, dirtyFields);

      if (modified.fullName) {
        const parts = modified.fullName.trim().split(/\s+/);
        modified.firstName = parts[0] || "";
        modified.lastName = parts.slice(1).join(" ") || "";
        delete modified.fullName;
      }

      await callApi(fn, { ...modified, ...(edit ? { userId: edit._id } : {}) }, { serverError: true, serverSuccess: true }, data => {
        updateCache("getAdminUsers", queryArgs, edit ? { update: { _id: edit._id, ...modified } } : { add: data });
        onOpenChange();
      });
    },
  });

  useEffect(() => {
    if (edit) resetForm({
      ...edit,
      fullName: `${edit.firstName} ${edit.lastName}`.trim()
    });
    else resetForm({ firstName: "", lastName: "", email: "", phoneNo: "", role: "", profile: { bio: "" } });
  }, [edit]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="2xl"
      classNames={{
        base: "rounded-[32px] p-4",
        closeButton: "top-8 right-8 text-gray-400 hover:bg-gray-50",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="px-5 pt-5 pb-0">
              <h2 className="text-[24px] font-bold text-[#1E1E23]">{viewOnly ? "View Admin" : edit ? "Edit Admin" : "Add New Admin"}</h2>
            </ModalHeader>
            <ModalBody className="px-5 py-8">
              <div className="flex flex-col gap-8">
                <div className="space-y-2">
                  <p className="text-[16px] font-bold text-[#374758]">Full Name</p>
                  <ControlledInput
                    rules={requiredValidation("Full Name")}
                    control={control}
                    name="fullName"
                    placeholder="Full name"
                    startContent={<User size={20} className="text-gray-400" />}
                    className="bg-white"
                    inputClassName="h-14 rounded-2xl border-gray-200"
                    isReadOnly={viewOnly}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-[16px] font-bold text-[#374758]">Email Address</p>
                  <ControlledInput
                    rules={emailRule}
                    control={control}
                    name="email"
                    placeholder="example@gmail.com"
                    startContent={<Mail size={20} className="text-gray-400" />}
                    className="bg-white"
                    inputClassName="h-14 rounded-2xl border-gray-200"
                    isReadOnly={viewOnly}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-[16px] font-bold text-[#374758]">Phone Number</p>
                  <ControlledInput
                    rules={requiredValidation("Phone Number")}
                    control={control}
                    name="phoneNo"
                    placeholder="+1 000 000 0000"
                    startContent={<Phone size={20} className="text-gray-400" />}
                    className="bg-white"
                    inputClassName="h-14 rounded-2xl border-gray-200"
                    isReadOnly={viewOnly}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-[16px] font-bold text-[#374758]">Admin Role</p>
                  <Controller
                    control={control}
                    rules={requiredValidation("Role")}
                    name="role"
                    render={({ field }) => (
                      <div className="relative">
                        <select
                          {...field}
                          disabled={viewOnly}
                          className="w-full h-14 pl-14 pr-10 bg-white border border-gray-200 rounded-2xl text-[16px] font-medium text-[#001C34] appearance-none focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] disabled:opacity-60"
                        >
                          <option value="">Select Role</option>
                          <option value="SUPER_ADMIN">Super Admin</option>
                          <option value="ADMIN_MANAGER">Admin Manager</option>
                          <option value="SUPPORT_ADMIN">Support Admin</option>
                        </select>
                        <Users size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
                        <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400" />
                      </div>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-[16px] font-bold text-[#374758]">Bio</p>
                  <ControlledInput
                    control={control}
                    name="profile.bio"
                    placeholder="Message here"
                    textArea
                    className="bg-white"
                    inputClassName="rounded-2xl border-gray-200 min-h-[160px] p-6 pt-6"
                    isReadOnly={viewOnly}
                  />
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="w-full flex justify-end gap-4">
              {!viewOnly && (
                <Button
                  onClick={handleSubmit}
                  className="w-fit bg-[#001C34] text-white font-bold h-16 px-10 rounded-full text-[18px]"
                  isLoading={isSubmitting}
                >
                  {edit ? "Update Details" : "Add Admin"}
                </Button>
              )}
              <Button
                onClick={onClose}
                variant="bordered"
                className="w-fit bg-white border-gray-100 text-[#374758] font-bold h-16 px-10 rounded-full text-[18px] hover:bg-gray-50"
              >
                {viewOnly ? "Close" : "Cancel"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}

function ChevronDown(props) {
  return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>;
}
