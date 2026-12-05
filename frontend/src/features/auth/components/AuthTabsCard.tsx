import { BrandMark } from "@/components/BrandMark";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const AuthTabsCard = () => {
  return (
    <Card className="w-full gap-5 rounded-ds-lg border border-midnight-20 bg-surface-muted p-6 text-ink-dark shadow-sm ring-0 sm:p-7">
      <CardHeader className="space-y-1.5 p-0">
        <div className="flex items-center gap-2">
          <BrandMark className="text-midnight" />
          <span className="text-ds-xs font-semibold tracking-wider text-ink-dark-secondary uppercase">
            KYB Onboard
          </span>
        </div>
        <CardTitle className="text-ds-xl font-normal tracking-tight text-ink-dark">
          Access KYB Onboard
        </CardTitle>
        <CardDescription className="text-ds-sm text-ink-dark-secondary">
          Sign in to your account or register a new organization profile.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <Tabs defaultValue="login" className="gap-4">
          <TabsList className="grid h-10 w-full grid-cols-2 rounded-ds-sm bg-snow p-1">
            <TabsTrigger
              value="login"
              className="rounded-ds-xs text-ds-sm font-medium text-ink-dark-secondary data-[state=active]:bg-midnight data-[state=active]:text-snow data-[state=active]:shadow-none"
            >
              Login
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="rounded-ds-xs text-ds-sm font-medium text-ink-dark-secondary data-[state=active]:bg-midnight data-[state=active]:text-snow data-[state=active]:shadow-none"
            >
              Register
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <LoginForm />
          </TabsContent>

          <TabsContent value="register">
            <RegisterForm />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
