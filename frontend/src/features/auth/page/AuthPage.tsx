import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { AuthTabsCard } from "@/features/auth/components/AuthTabsCard";
import { AuthLayout } from "@/features/auth/layouts/AuthLayout";
import { useVerifyMutation } from "@/features/auth/hooks/useVerifyMutation";

const AuthPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const token = searchParams.get("token");
  const verifiedToken = useRef<string | null>(null);
  const { mutate: verifyAccount } = useVerifyMutation();
  useEffect(() => {
    if (!token || verifiedToken.current === token) return;
    verifiedToken.current = token;

    verifyAccount(token, {
      onSettled: () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("token");
        setSearchParams(nextParams, { replace: true });
      },
    });
  }, [searchParams, setSearchParams, token, verifyAccount]);

  return (
    <AuthLayout>
      <AuthTabsCard />
    </AuthLayout>
  );
};

export default AuthPage;
