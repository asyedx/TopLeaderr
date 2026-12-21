"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormSchema } from "@/components/forms/schema/LoginFormSchema";
import SubmitButton from "@/components/buttons/SubmitButton";
import { login, providerLogin } from "@/app/actions/login";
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
import { FieldErrorsDisplay, handleFormErrors } from "@/components/forms/form";
import { Button } from "../ui/button";
import GoogleSignInButton from "../buttons/social/GoogleSigninButton";
export type LoginInputs = z.infer<typeof LoginFormSchema>;

export default function LoginForm() {
  const form = useForm<LoginInputs>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: { username: "", password: "", rememberMe: true },
    criteriaMode: "all",
  });

  function onSubmit(data: LoginInputs) {
    console.log("data is", data);
    return new Promise(async (resolve, reject) => {
      try {
        await login(data);
      } catch (error: any) {
        handleFormErrors(form, error);
      }
      resolve("submitted");
    });
  }

  return (
    <>
      <div className="flex text-6xl font-semibold justify-center md:justify-start items-center md:text-start my-3">
        <div className="flex gap-3">Login</div>
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col justify-center w-96 gap-5"
        >
          <FieldErrorsDisplay fieldErrors={form.formState.errors.root} root />
          <fieldset
            disabled={form.formState.isSubmitting ? true : false}
            className="flex flex-col gap-2"
          >
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="username" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input placeholder="password" type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-end space-x-3 my-2">
                  <FormLabel>Remember Me</FormLabel>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </fieldset>
          <SubmitButton formState={form.formState} />
        </form>
      </Form>
      <GoogleSignInButton form={form} />
    </>
  );
}
