import { z } from "zod";
const MAX_FILE_SIZE = 3000000;
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const UpdateUserFormSchema = z
  .object({
    username: z.string().min(1, "Username can't be empty").optional(),
    new_password1: z.string().optional(),
    new_password2: z.string().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    email: z.string().optional(),
    avatar:
      typeof window === "undefined"
        ? z.any()
        : z
            .instanceof(FileList)
            .refine((fileList) => {
              if (!fileList || fileList.length == 0) return true;
              console.log("file type: ", fileList.item(0)?.type);
              return ACCEPTED_IMAGE_TYPES.includes(fileList.item(0)?.type!);
            }, "Only .jpg, .jpeg, .png, and .webp formats are supported.")
            .refine((fileList) => {
              if (!fileList || fileList.length == 0) return true;
              return fileList.item(0)?.size! <= MAX_FILE_SIZE;
            }, "Max image size is 3MB.")
            .optional()
            .or(z.string()),
    creator: z.boolean().optional(),
    bio: z.string().optional(),
  })
  .refine((data) => data.new_password1 === data.new_password2, {
    message: "Passwords don't match",
    path: ["new_password2"],
  });
