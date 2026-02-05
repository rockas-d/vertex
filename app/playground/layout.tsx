import { OnboardingProvider } from "@/lib/providers/onboarding";

export default function PlaygroundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OnboardingProvider>{children}</OnboardingProvider>;
}
