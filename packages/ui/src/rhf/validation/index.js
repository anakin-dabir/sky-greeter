import { capitalizeFirst } from "../../utils/capitalizeFirst";

export const emailRule = {
  required: "Email is required",
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Enter a valid email address",
  },
};

export const passordRule = {
  required: "Password is required",
  minLength: {
    value: 6,
    message: "Must be greater than 6 characters",
  },
};

export function requiredValidation(field) {
  return { required: `${capitalizeFirst(field)} is required` };
}

export const numberRule = {
  validate: {
    isNumber: value => !isNaN(Number(value)) || "Must be a valid number",
  },
};
