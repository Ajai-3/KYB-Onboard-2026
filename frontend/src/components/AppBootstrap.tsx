import AppLoader from "@/components/loaders/AppLoader";
import { useBootstrap } from "@/app/hooks/useBootstrap";

export const AppBootstrap = ({ children }: { children: React.ReactNode }) => {
  const bootstrap = useBootstrap();

  if (bootstrap.isLoading) {
    return <AppLoader />;
  }

  return <>{children}</>;
};
