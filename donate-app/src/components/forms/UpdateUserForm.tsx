"use client";
import { z } from "zod";
import Link from "next/link";
import { PageContainer } from "@/components/layout/PageContainer";
import UsernameDisplay from "@/components/user/UsernameDisplay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateUserFormSchema } from "@/components/forms/schema/UpdateUserFormSchema";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "../ui/textarea";
import SubmitButton from "@/components/buttons/SubmitButton";
import { update } from "@/app/actions/update";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserDataProps } from "@/auth";
import { useToast } from "@/components/ui/use-toast";
import { FieldErrorsDisplay, handleFormErrors } from "@/components/forms/form";
import SocialInfo from "../user/SocialInfo";
import AvatarCropperModal from "../user/AvatarCropperModal";
import StripePayoutsCard from "../user/StripePayoutsCard";
import { StripeAccountStatus } from "@/app/actions/donations";
import Info from "../misc/Info";

export type UpdateUserInputs = z.infer<typeof UpdateUserFormSchema>;

export interface UpdateUserFormProps {
  user: UserDataProps;
  socialInfo: {
    google?: any;
    facebook?: any;
    twitter?: any;
    instagram?: any;
    discord?: any;
  } | null;
  stripeStatus?: StripeAccountStatus | null;
}

export default function UpdateUserForm(props: UpdateUserFormProps) {
  const user = props.user;
  const router = useRouter();
  const [hideSubmit, setHideSubmit] = useState(true);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const form = useForm<UpdateUserInputs>({
    resolver: zodResolver(UpdateUserFormSchema),
    defaultValues: {
      username: user.username,
      new_password1: "",
      new_password2: "",
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      avatar: user.avatar, // Set a default or placeholder value
      creator: user.creator,
      bio: user.bio,
    },
    criteriaMode: "all",
  });

  const watchedAvatar = form.watch("avatar");

  useEffect(() => {
    const validatedFields = UpdateUserFormSchema.safeParse({
      avatar: watchedAvatar,
    });
    if (!validatedFields.success) {
      setPreviewUrl("");
      return;
    }

    if (
      typeof window !== "undefined" &&
      watchedAvatar instanceof FileList &&
      watchedAvatar.length > 0
    ) {
      const objectUrl = URL.createObjectURL(watchedAvatar[0]);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }

    if (
      typeof watchedAvatar === "string" &&
      watchedAvatar !== "" &&
      watchedAvatar !== "https://127.0.0.1:8000/media/default/avatar.png"
    ) {
      setPreviewUrl(watchedAvatar);
      return;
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

  function previewImage() {
    if (!previewUrl) return <></>;

    return (
      <div className="flex flex-col grow gap-2">
        <p> Preview: </p>
        <Avatar className="h-16 w-16 self-center">
          <AvatarImage src={previewUrl} alt="avatar-preview" />
          <AvatarFallback>
            <AvatarImage
              src="https://127.0.0.1:8000/media/default/avatar.png"
              alt="avatar-preview"
            />
          </AvatarFallback>
        </Avatar>
        <Button
          type="button"
          onClick={() => {
            form.setValue("avatar", "", { shouldDirty: true });
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          disabled={hideSubmit}
        >
          Remove avatar
        </Button>
      </div>
    );
  }

  function onSubmit(data: UpdateUserInputs) {
    console.log("data is", data);

    // get only modified entries
    const modifiedData = Object.fromEntries(
      Object.keys(form.formState.dirtyFields).map((key) => [
        key,
        data[key as keyof typeof data],
      ])
    );

    console.log("changed: ", modifiedData);

    if (Object.keys(modifiedData).length === 0) {
      setHideSubmit(true);
      return;
    }

    // need to validate client-side to pickup errors and because files cannot be sent to server components
    const validatedFields = UpdateUserFormSchema.safeParse(modifiedData);

    if (!validatedFields.success) {
      form.setError("root", {
        type: "custom",
        message: "Invalid fields.",
      });
      return;
    }

    // convert to formData

    let formData = new FormData();
    Object.entries(modifiedData).map(([k, v]) => {
      if (k == "avatar" && v instanceof FileList) {
        formData.append(k.toString(), v[0]);
      } else {
        formData.append(k.toString(), v);
      }
    });

    return new Promise(async (resolve, reject) => {
      try {
        await update(formData);
        toast({
          variant: "success",
          title: "Account updated!",
          description: "account was successfully updated",
        });
        setHideSubmit(true);
        router.refresh();
      } catch (error: any) {
        handleFormErrors(form, error);
        toast({
          variant: "destructive",
          title: "Failed to update account",
          description: "errors were encountered in account update",
        });
      }
      resolve("submitted");
    });
  }

  return (
    <PageContainer>
      <div className="flex flex-col gap-3">
        <UsernameDisplay user={user} />
        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild variant="outline" size="sm">
            <Link href={`/user/${encodeURIComponent(user.username)}`}>
              View Public Profile
            </Link>
          </Button>
          {user.creator && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/creator/${encodeURIComponent(user.username)}`}>
                View Creator Portal
              </Link>
            </Button>
          )}
        </div>
      </div>
      {user.creator && (
        <StripePayoutsCard stripeStatus={props.stripeStatus ?? null} />
      )}
      {props.socialInfo && user.has_usable_password === false && (
        <Info
          title="Note"
          message="You signed up with a social account and don't have a local password yet. Setting a password lets you log in with your username and password as well, and is required before you can disconnect your social account."
        />
      )}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col justify-center w-full max-w-2xl gap-5"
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
                    <Input {...field} type="email" readOnly={hideSubmit} />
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
                      disabled={hideSubmit}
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
                        <Input {...field} readOnly={hideSubmit} />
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
                        <Input {...field} readOnly={hideSubmit} />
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
                    <Input
                      {...field}
                      autoComplete="new-password"
                      readOnly={hideSubmit}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="new_password1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {user.has_usable_password === false
                      ? "Set Password"
                      : "New Password"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      {...field}
                      autoComplete="new-password"
                      readOnly={hideSubmit}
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
                    <Input
                      type="password"
                      {...field}
                      readOnly={hideSubmit}
                    />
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
                      disabled={hideSubmit}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <p className="text-secondary-foreground">
              image will be cropped and resized to 300 x 300
            </p>
            {previewImage()}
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
                      readOnly={hideSubmit}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </fieldset>

          <SocialInfo
            user={user}
            myprofile={true}
            socialInfo={props.socialInfo}
          ></SocialInfo>

          {!hideSubmit ? (
            <>
              <SubmitButton formState={form.formState} />
              <Button
                type="button"
                variant={"destructive"}
                onClick={() => {
                  setHideSubmit(true);
                  form.reset();
                  toast({
                    variant: "destructive",
                    title: "Operation cancelled!",
                    description: "profile was not successfully updated",
                  });
                }}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant={"submit"}
              onClick={() => setHideSubmit(false)}
            >
              Edit
            </Button>
          )}
        </form>
      </Form>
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
    </PageContainer>
  );
}
