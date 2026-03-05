import * as yup from "yup";
export const signupSchema = new yup.ObjectSchema({
    email: yup
        .string()
        .email("Enter a valid Email")
        .required("Email is required"),
    password: yup
        .string()
        .required("Password is required")
        .min(6, "Password must be upto six characters"),
    firstName:yup
        .string()
        .required("First Name is required"),
    lastName:yup 
        .string()
        .required("Last  Name is Required")
})