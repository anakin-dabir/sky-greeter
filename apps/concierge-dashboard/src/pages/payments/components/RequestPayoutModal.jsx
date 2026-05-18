import { useCreatePayoutRequestMutation, useGetPayoutMethodsQuery } from "@ui/api";
import { Button, Input, Modal, Select, ThemeButton } from "@ui/components";
import { useUpdateRTKCache } from "@ui/hooks";
import { numberRule, requiredValidation, useFormValidation } from "@ui/rhf";
import { callApi } from "@ui/utils";
import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";

export function RequestPayoutModal({ isOpen, onOpenChange, balance }) {
  const { updateCache } = useUpdateRTKCache();
  const [createPayoutRequest] = useCreatePayoutRequestMutation();
  const { data: payoutMethodsRes } = useGetPayoutMethodsQuery();
  const payoutMethods = payoutMethodsRes?.data || [];
  const methodOptions = useMemo(
    () =>
      payoutMethods.map(method => ({
        label: method?.label || String(method?.type || "").replace(/_/g, " "),
        value: method?._id,
      })),
    [payoutMethods]
  );

  const methodMap = useMemo(() => {
    return new Map(payoutMethods.map(method => [String(method?._id), method]));
  }, [payoutMethods]);

  const { control, handleSubmit, reset, isSubmitting, setFieldValue, watch } = useFormValidation({
    defaultValues: {
      amount: "",
      payoutMethodId: "",
    },
    onSubmit: async data => {
      const method = methodMap.get(String(data.payoutMethodId));
      await callApi(
        createPayoutRequest,
        {
          amount: Number(data.amount),
          payoutMethodId: data.payoutMethodId,
          payoutMethod: method?.type,
        },
        {
          success: "Payout Request created successfully!",
          error: "Failed to create payout request, Try Again!",
        },
        data => {
          updateCache("getPayoutRequests", {}, { add: data });
          reset();
          onOpenChange();
        }
      );
    },
  });

  const selectedMethodId = watch("payoutMethodId");

  useEffect(() => {
    if (!payoutMethods.length) return;

    const hasSelected = payoutMethods.some(method => String(method?._id) === String(selectedMethodId || ""));
    if (hasSelected) return;

    const defaultMethod = payoutMethods.find(method => method?.isDefault) || payoutMethods[0];
    if (defaultMethod?._id) {
      setFieldValue("payoutMethodId", String(defaultMethod._id), { shouldDirty: false });
    }
  }, [payoutMethods, selectedMethodId, setFieldValue]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading="Request Payout"
      contentContinerClassName="gap-6"
      hideCloseIcon
      customButtons={
        <div className="flex flex-col gap-4 w-full">
          <ThemeButton size="lg" onClick={handleSubmit} loading={isSubmitting}>
            Request Payout
          </ThemeButton>
          <Button color="default" onClick={onOpenChange}>
            Cancel
          </Button>
        </div>
      }
    >
      <Controller
        control={control}
        name="amount"
        rules={{
          required: "Payout amount is required",
          ...numberRule,
          min: { value: 1, message: "Amount can't be less than 1" },
          max: {
            value: balance,
            message: `Amount cannot exceed available balance: ${balance}`,
          },
        }}
        render={({ field: { value, onChange }, fieldState: { error } }) => {
          return (
            <Input
              isFocused
              label="Request Amount"
              value={value}
              onChange={onChange}
              startContent={<div className="text-gray-600">$</div>}
              error={!!error}
              errorMessage={error?.message}
            />
          );
        }}
      />
      <Controller
        control={control}
        name="payoutMethodId"
        rules={requiredValidation("Payout method")}
        render={({ field: { value, onChange }, fieldState: { error } }) => {
          return (
            <Select
              value={value}
              onChange={onChange}
              allowEmptySelect={false}
              label="Payout Method"
              selectItems={methodOptions}
              placeholder="Select Payout Method"
              error={!!error}
              errorMessage={error?.message}
            />
          );
        }}
      />
    </Modal>
  );
}
