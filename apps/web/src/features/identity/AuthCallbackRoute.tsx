import { useEffect, useRef, useState } from "react";
import { FoundationState, secondaryDarkLinkClasses } from "@/app/FoundationState";
import { Link, useNavigation } from "@/app/navigation";
import { useAuth } from "@/auth/AuthProvider";

export default function AuthCallbackRoute() {
  const auth = useAuth();
  const { navigate } = useNavigation();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    const callbackUrl = window.location.href;
    navigate("/auth/callback", { replace: true });
    auth.completeLogin(callbackUrl)
      .then((returnTo) => navigate(returnTo, { replace: true }))
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : "Sign-in could not be completed.");
      });
  }, [auth, navigate]);

  if (error) {
    return (
      <FoundationState
        action={<Link className={secondaryDarkLinkClasses} href="/login">Return to sign in</Link>}
        eyebrow="Secure sign-in"
        message={error}
        title="We could not complete sign-in"
      />
    );
  }
  return <FoundationState eyebrow="Secure sign-in" message="Verifying the identity response and opening your workspace." title="Completing sign-in…" />;
}
