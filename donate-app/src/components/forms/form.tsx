import {
  FieldError,
  FieldValues,
  FormState,
  MultipleFieldErrors,
  Path,
  UseFormReturn,
} from "react-hook-form";

export interface FieldErrorsDisplayProps
  extends React.ComponentPropsWithRef<"div"> {
  fieldErrors:
    | FieldError
    | (Record<
        string,
        Partial<{
          type: string | number;
          message: string;
        }>
      > &
        Partial<{
          type: string | number;
          message: string;
        }>)
    | undefined;
  root?: boolean;
}

export function FieldErrorsDisplay(props: FieldErrorsDisplayProps) {
  const { fieldErrors, root, className } = props;
  console.log("field errors: ", fieldErrors);

  if (!fieldErrors) {
    return null;
  }

  if ("message" in fieldErrors) {
    return (
      <span
        className={
          root
            ? `text-md text-font-semibold text-textcolorerror text-center ${className}`
            : className
        }
      >
        {fieldErrors.message}
      </span>
    );
  }

  if (fieldErrors.types) {
    return (
      <ul>
        {Object.values(fieldErrors.types).map((errorMessage, idx) => (
          <li
            key={idx}
            className={
              root
                ? `text-md text-font-semibold text-textcolorerror text-center ${className}`
                : className
            }
          >
            {errorMessage}
          </li>
        ))}
      </ul>
    );
  }
}

export function listToErrorMapping(list: string[]): Record<string, string> {
  return list.reduce((acc, curr, index) => {
    acc[`error${index}`] = curr;
    return acc;
  }, {} as Record<string, string>);
}

export function handleFormErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: any,
  customMapping?: Record<string, Path<T>>
) {
  if (error.message) {
    if ((error.message as string).startsWith("<!doctype html>")) {
      form.setError("root" as Path<T>, {
        type: "custom",
        message: "An unexpected error occurred.",
      });
      return;
    }
    try {
      const errors = JSON.parse(error.message);
      console.log("errors", errors);
      Object.keys(errors).forEach((key) => {
        // Cast key as Path<T>
        const typedKey = key as Path<T>;

        if (key in form.getValues()) {
          console.log(
            "setting form with errors: ",
            listToErrorMapping(errors[key])
          );
          form.setError(typedKey, {
            types: listToErrorMapping(errors[key]),
          });
        } else {
          console.log("checking key: ", key);
          if (customMapping && key in customMapping) {
            console.log(
              "setting form with errors: ",
              listToErrorMapping(errors[key])
            );
            form.setError(customMapping[key], {
              types: listToErrorMapping(errors[key]),
            });
          } else {
            console.log(
              "setting form with root errors: ",
              listToErrorMapping(errors[key])
            );
            form.setError("root", {
              types: listToErrorMapping(errors[key]),
            });
          }
        }
      });
    } catch (jsonError) {
      console.error("Failed to parse JSON error:", jsonError);
      console.log("setting form with root error: ", jsonError);
      form.setError("root" as Path<T>, {
        type: "custom",
        message: error.message,
      });
    }
  } else {
    console.error("Unexpected error:", error);
    form.setError("root" as Path<T>, {
      type: "custom",
      message: "An unexpected error occurred.",
    });
  }
}
