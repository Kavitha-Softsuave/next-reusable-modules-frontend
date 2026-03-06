import * as yup from "yup";
export const otpSchema = yup.object({
  email: yup
    .string()
    .email("Enter a valid Email")
    .required("Email is required"),
  code: yup
    .string()
    .required("OTP is required")
    .min(6, "OTP must be a 6-character string")
    .max(6, "OTP must be a 6-character string"),
});
