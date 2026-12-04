import { AuthTabsCard } from "@/features/auth/components/AuthTabsCard";
import { AuthLayout } from "@/features/auth/layouts/AuthLayout";

const AuthPage = () => {
  return (
    <AuthLayout>
      <AuthTabsCard />
    </AuthLayout>
  );
};

export default AuthPage;