"use client";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ForgotPasswordFormSchema } from "@/components/forms/schema/ForgotPasswordFormSchema";
import SubmitButton from "@/components/buttons/SubmitButton";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "../ui/checkbox";
import { forgotPassword } from "@/app/actions/forgotPassword";
import { useToast } from "@/components/ui/use-toast";
import { FieldErrorsDisplay, handleFormErrors } from "@/components/forms/form";
export type ForgotPasswordInputs = z.infer<typeof ForgotPasswordFormSchema>;

export default function ForgotPasswordForm() {
  const { toast } = useToast();

  const form = useForm<ForgotPasswordInputs>({
    resolver: zodResolver(ForgotPasswordFormSchema),
    defaultValues: { email: "" },
    criteriaMode: "all",
  });

  function onSubmit(data: ForgotPasswordInputs) {
    console.log("data is", data);
    return new Promise(async (resolve, reject) => {
      try {
        await forgotPassword(data);
        toast({
          variant: "success",
          title: "Email sent!",
          description: "check your email for a password reset link",
        });
      } catch (error: any) {
        handleFormErrors(form, error);
        toast({
          variant: "destructive",
          title: "Couldn't send email!",
          description: "Failed to send email",
        });
      }
      resolve("submitted");
    });
  }

  return (
    <>
      <div className="flex text-6xl font-semibold justify-center md:justify-start items-center md:text-start my-3">
        <div className="flex gap-3">Forgot Password</div>
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={"flex flex-col justify-center w-96 gap-5"}
        >
          <FieldErrorsDisplay fieldErrors={form.formState.errors.root} root />
          <fieldset
            disabled={form.formState.isSubmitting ? true : false}
            className="flex flex-col gap-2"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-md">
                    Enter the email associated with your account
                  </FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </fieldset>
          <SubmitButton formState={form.formState} />
        </form>
      </Form>
    </>
  );
}
