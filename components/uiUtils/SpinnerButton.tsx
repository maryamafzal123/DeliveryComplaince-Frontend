"use client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { ComponentProps } from "react";

interface SpinnerButtonProps
  extends ComponentProps<typeof Button> {
  isLoading?: boolean;
  label: string;
  loadingLabel?: string;
}


export function SpinnerButton({
  isLoading = false,
  label,
  loadingLabel,
  className,
  disabled,
  children,
  ...props
}: SpinnerButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled || isLoading}
      className={cn(className)}
    >
      {isLoading && <Spinner className="h-4 w-4 mr-2" />}
      {isLoading ? loadingLabel || "Loading..." : label}
      {children}
    </Button>
  );
}
