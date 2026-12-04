import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  loginSchema,
  type LoginInput,
} from "@/features/auth/schemas/authSchema";
import { useLoginMutation } from "@/features/auth/hooks/useLoginMutation";

export const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const loginMutation = useLoginMutation(setServerError);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginInput) => {
    loginMutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2.5">
      <div className="space-y-1">
        <Label htmlFor="login-email" className="text-ds-sm text-ink-dark">
          Email
        </Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby="login-email-error"
          className="h-10 border-midnight-20 bg-surface-muted px-3 text-ink-dark placeholder:text-midnight-60"
          {...register("email")}
        />
        <p
          id="login-email-error"
          role="alert"
          aria-live="polite"
          className="h-4 text-ds-xs leading-4 font-medium text-destructive"
        >
          {errors.email?.message ?? ""}
        </p>
      </div>

      <div className="space-y-1">
        <Label htmlFor="login-password" className="text-ds-sm text-ink-dark">
          Password
        </Label>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby="login-password-error"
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
          id="login-password-error"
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
        disabled={loginMutation.isPending}
        className="group mt-1 h-10 w-full justify-between rounded-ds-pill bg-midnight pr-1.5 pl-5 text-ds-sm font-medium text-snow hover:bg-midnight-95"
      >
        <span>{loginMutation.isPending ? "Signing in…" : "Sign in to portal"}</span>
        <span className="inline-flex size-7 items-center justify-center rounded-ds-sm bg-lime-accent text-midnight transition-colors duration-instant group-hover:bg-lime-accent-hover">
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </Button>
    </form>
  );
};
