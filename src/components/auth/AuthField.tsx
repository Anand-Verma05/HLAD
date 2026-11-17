"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";

type AuthFieldProps = Omit<React.ComponentProps<typeof Input>, "id"> & {
  id: string;
  label: string;
  /** Small note under the input (e.g. a password rule). */
  hint?: string;
};

/** A labelled input for the auth forms. Password fields get a show/hide toggle. */
export function AuthField({ id, label, hint, type, ...props }: AuthFieldProps) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="font-display text-base font-normal text-foreground">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={isPassword && shown ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`h-12 rounded-lg border-border bg-background/70 px-4 font-body text-base md:text-base ${isPassword ? "pr-12" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground transition-colors hover:text-primary"
          >
            {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="font-body text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
