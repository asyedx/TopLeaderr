"use client";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ResetPasswordFormSchema } from "@/components/forms/schema/ResetPasswordFormSchema";
import SubmitButton from "@/components/buttons/SubmitButton";
import { useParams } from "next/navigation";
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
import { useToast } from "@/components/ui/use-toast";
import { resetPassword } from "@/app/actions/resetPassword";
import { FieldErrorsDisplay, handleFormErrors } from "@/components/forms/form";
export type ForgotPasswordInputs = z.infer<typeof ResetPasswordFormSchema>;

export default function ForgotPasswordForm() {
  const { toast } = useToast();
  const params = useParams<{ uid: string; token: string }>();

  console.log("search params", params);

  // Ensure param exists and split it into the desired parts
  const [uid, token] = [
    params.uid ? params.uid : "",
    params.token ? params.token : "",
  ];

  const form = useForm<ForgotPasswordInputs>({
    resolver: zodResolver(ResetPasswordFormSchema),
    defaultValues: { new_password1: "", new_password2: "" },
    criteriaMode: "all",
  });

  function onSubmit(data: ForgotPasswordInputs) {
    console.log("data is", data);
    return new Promise(async (resolve, reject) => {
      try {
        await resetPassword(data, uid, token);
        toast({
          variant: "success",
          title: "Password reset!",
          description: "password has been successfully reset",
        });
      } catch (error: any) {
        handleFormErrors(form, error);
        toast({
          variant: "destructive",
          title: "Couldn't reset password!",
          description: "Failed to reset password",
        });
      }
      resolve("submitted");
    });
  }

  return (
    <>
      <div className="flex text-6xl font-semibold justify-center md:justify-start items-center md:text-start my-3">
        <div className="flex gap-3">Reset Password</div>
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
              name="new_password1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      {...field}
                      autoComplete="new-password"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="new_password2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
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
