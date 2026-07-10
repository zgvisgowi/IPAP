import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "ელ. ფოსტა სავალდებულოა")
    .email("შეიყვანეთ სწორი ელ. ფოსტა"),
  password: z.string().min(1, "პაროლი სავალდებულოა"),
});

const baseRegisterFields = {
  name: z.string().min(2, "სახელი სავალდებულოა"),
  surname: z.string().min(2, "გვარი სავალდებულოა"),
  email: z.string().min(1, "ელ. ფოსტა სავალდებულოა").email("შეიყვანეთ სწორი ელ. ფოსტა"),
  password: z.string().min(8, "პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს"),
  password_confirmation: z.string().min(1, "გაიმეორეთ პაროლი"),
  contact_number: z.string().min(9, "შეიყვანეთ სწორი ტელეფონის ნომერი"),
};
export const doctorRegisterSchema = z
  .object({
    role: z.literal("doctor"),
    ...baseRegisterFields,
    speciality: z.string().min(2, "მიუთითეთ სპეციალობა"),
    department_id: z.string().min(1, "აირჩიეთ დეპარტამენტი"),
    license_number: z.string().min(1, "მიუთითეთ ლიცენზიის ნომერი"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "პაროლები არ ემთხვევა",
    path: ["password_confirmation"],
  });

export const patientRegisterSchema = z
  .object({
    role: z.literal("patient"),
    ...baseRegisterFields,
    gender: z.enum(["male", "female"], {
      error: () => "აირჩიეთ სქესი",
    }),
    address: z.string().min(2, "მიუთითეთ მისამართი"),
    date_of_birth: z.string().min(1, "მიუთითეთ დაბადების თარიღი"),
    personal_id: z
      .string()
      .min(9, "პირადი ნომერი უნდა შეიცავდეს 9-11 ციფრს")
      .max(11, "პირადი ნომერი უნდა შეიცავდეს 9-11 ციფრს"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "პაროლები არ ემთხვევა",
    path: ["password_confirmation"],
  });

export const registerSchema = z.discriminatedUnion("role", [
  doctorRegisterSchema,
  patientRegisterSchema,
]);