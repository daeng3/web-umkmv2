// Shared form-action result shapes. Kept out of "use server" files so those
// modules only export async functions.

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
  message?: string;
};

export type AdminFormState = FormState;
