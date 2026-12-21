import React from "react";
import { FieldValues, FormState } from "react-hook-form";
import LoadingSpinner from "../misc/LoadingSpinner";
import { Button, ButtonProps } from "../ui/button";

interface SubmitButtonProps extends ButtonProps {
  formState?: FormState<FieldValues>;
}

export default function SubmitButton(props: SubmitButtonProps) {
  const { formState, ...otherProps } = props;
  return (
    <Button
      type="submit"
      variant="submit"
      disabled={props.formState ? props.formState?.isSubmitting : false}
      className={` bg-btnactionprimary active:bg-btnactionsecondary ${
        props.formState?.isSubmitting ? "opacity-50 bg-btnactionsecondary" : ""
      }`}
      {...otherProps}
    >
      {props.formState?.isSubmitting ? (
        <>
          <LoadingSpinner />
          Processing...
        </>
      ) : (
        "Submit"
      )}
    </Button>
  );
}
