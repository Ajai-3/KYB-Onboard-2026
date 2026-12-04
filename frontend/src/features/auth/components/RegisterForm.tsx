import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  registerSchema,
  type RegisterInput,
} from "@/features/auth/schemas/authSchema";
import { useSignupMutation } from "@/features/auth/hooks/useSignupMutation";

export const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const signupMutation = useSignupMutation(setServerError);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: RegisterInput) => {
    signupMutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2.5">
      <div className="space-y-1">
        <Label htmlFor="register-name" className="text-ds-sm text-ink-dark">
          Full Name
        </Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          aria-invalid={Boolean(errors.name)}
          aria-describedby="register-name-error"
          className="h-10 border-midnight-20 bg-surface-muted px-3 text-ink-dark placeholder:text-midnight-60"
          {...register("name")}
        />
        <p
          id="register-name-error"
          role="alert"
          aria-live="polite"
          className="h-4 text-ds-xs leading-4 font-medium text-destructive"
        >
          {errors.name?.message ?? ""}
        </p>
      </div>

      <div className="space-y-1">
        <Label htmlFor="register-email" className="text-ds-sm text-ink-dark">
          Email
        </Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby="register-email-error"
          className="h-10 border-midnight-20 bg-surface-muted px-3 text-ink-dark placeholder:text-midnight-60"
          {...register("email")}
        />
        <p
          id="register-email-error"
          role="alert"
          aria-live="polite"
          className="h-4 text-ds-xs leading-4 font-medium text-destructive"
        >
          {errors.email?.message ?? ""}
        </p>
      </div>

      <div className="space-y-1">
        <Label htmlFor="register-password" className="text-ds-sm text-ink-dark">
          Password
        </Label>
        <div className="relative">
          <Input
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby="register-password-error"
            className="h-10 border-midnight-20 bg-surface-muted pr-10 pl-3 text-ink-dark placeholder:text-midnight-60"
            {...register("password")}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 text-ink-dark-secondary hover:bg-snow hover:text-ink-dark"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
        <p
          id="register-password-error"
          role="alert"
          aria-live="polite"
          className="h-4 text-ds-xs leading-4 font-medium text-destructive"
        >
          {errors.password?.message ?? ""}
        </p>
      </div>

      {serverError && (
        <p
          role="alert"
          className="rounded-ds-xs border border-destructive/30 bg-snow px-3 py-2 text-ds-xs text-destructive"
        >
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        disabled={signupMutation.isPending}
        className="group mt-1 h-10 w-full justify-between rounded-ds-pill bg-midnight pr-1.5 pl-5 text-ds-sm font-medium text-snow hover:bg-midnight-95"
      >
        <span>{signupMutation.isPending ? "Creating account…" : "Create account"}</span>
        <span className="inline-flex size-7 items-center justify-center rounded-ds-sm bg-lime-accent text-midnight transition-colors duration-instant group-hover:bg-lime-accent-hover">
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </Button>
    </form>
  );
};
