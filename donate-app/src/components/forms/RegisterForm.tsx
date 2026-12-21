"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterFormSchema } from "@/components/forms/schema/RegisterFormSchema";
import SubmitButton from "@/components/buttons/SubmitButton";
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
import { Textarea } from "../ui/textarea";
import { register } from "@/app/actions/register";
import { useToast } from "@/components/ui/use-toast";
import { FieldErrorsDisplay, handleFormErrors } from "@/components/forms/form";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import AvatarCropperModal from "@/components/user/AvatarCropperModal";
import GoogleSignInButton from "@/components/buttons/social/GoogleSigninButton";

export type RegisterInputs = z.infer<typeof RegisterFormSchema>;

export default function RegisterForm() {
  const { toast } = useToast();
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<RegisterInputs>({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      username: "",
      password: "",
      password2: "",
      first_name: "",
      last_name: "",
      email: "",
      avatar: "",
      creator: false,
      bio: "",
    },
    criteriaMode: "all",
  });

  const watchedAvatar = form.watch("avatar");

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      watchedAvatar instanceof FileList &&
      watchedAvatar.length > 0
    ) {
      const objectUrl = URL.createObjectURL(watchedAvatar[0]);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl("");
  }, [watchedAvatar]);

  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      form.setError("avatar", {
        type: "manual",
        message: "Only .jpg, .jpeg, .png, and .webp formats are supported.",
      });
      return;
    }
    setPendingCropFile(file);
  };

  function onSubmit(data: RegisterInputs) {
    console.log("data is", data);

    // need to validate client-side to pickup errors and because files cannot be sent to server components
    const validatedFields = RegisterFormSchema.safeParse(data);

    if (!validatedFields.success) {
      form.setError("root", {
        type: "custom",
        message: "Invalid fields.",
      });
      return;
    }

    // convert to formData

    console.log("validate fields: ", validatedFields.data);

    let formData = new FormData();
    Object.entries(validatedFields.data).map(([k, v]) => {
      if (k == "avatar" && v instanceof FileList) {
        if (v.length == 0) {
          formData.append(k.toString(), "");
        } else {
          formData.append(k.toString(), v[0]);
        }
      } else {
        formData.append(k.toString(), v);
      }
    });

    return new Promise(async (resolve, reject) => {
      try {
        await register(formData);
        toast({
          variant: "success",
          title: "Account created!",
          description: "account was successfully registered",
        });
      } catch (error: any) {
        handleFormErrors(form, error, { non_field_errors: "password" });
        toast({
          variant: "destructive",
          title: "Failed to create account",
          description: "errors were encountered in account registration",
        });
      }
      resolve("submitted");
    });
  }

  return (
    <>
      <div className="flex text-6xl font-semibold justify-center md:justify-start items-center md:text-start my-3">
        <div className="flex gap-3">Register</div>
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col justify-center w-96 gap-5"
          autoComplete="off"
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
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="creator"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormLabel>Creator</FormLabel>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormDescription>
                    {" "}
                    Is this a creator account?{" "}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.watch("creator") && (
              <>
                <FormField
                  control={form.control}
                  name="first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input {...field} required />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input {...field} required />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="new-password" />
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
              name="password2"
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
            <FormField
              control={form.control}
              name="avatar"
              render={() => (
                <FormItem>
                  <FormLabel>Avatar</FormLabel>
                  <FormControl>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleAvatarFileSelect}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {previewUrl && (
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={previewUrl} alt="avatar-preview" />
                </Avatar>
                <span className="text-xs text-muted-foreground">
                  Cropped preview (300 x 300)
                </span>
              </div>
            )}
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us a little bit about yourself"
                      className="resize-none"
                      {...field}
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
      <GoogleSignInButton message="Sign up with Google" />
      <AvatarCropperModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onComplete={(croppedFiles) => {
          form.setValue("avatar", croppedFiles, {
            shouldDirty: true,
            shouldValidate: true,
          });
          setPendingCropFile(null);
        }}
      />
    </>
  );
}
