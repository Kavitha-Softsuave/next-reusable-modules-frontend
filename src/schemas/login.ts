import * as yup from "yup";
export const loginSchema = yup.object({
email:yup
     .string()
     .email("Enter a valid Email")
     .required("Email is required"),
password: yup
     .string()
     .required("Password is required")
     .min(6,"Password must be upto six characters")

})