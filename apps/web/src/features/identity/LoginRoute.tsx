import { ArrowRight, LockKeyhole, MoonStar } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui";
import { PublicFrame, RouteHeading } from "@/app/FoundationState";
import { useNavigation } from "@/app/navigation";
import { safeReturnPath } from "@/auth/session";

export default function LoginRoute() {
  const auth = useAuth();
  const { navigate, search } = useNavigation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const parameters = new URLSearchParams(search);
  const returnTo = safeReturnPath(parameters.get("returnTo"));

  useEffect(() => {
    if (auth.status === "authenticated") {
      navigate(returnTo, { replace: true });
    }
  }, [auth.status, navigate, returnTo]);

  async function signIn() {
    setPending(true);
    setError(null);
    try {
      await auth.beginLogin(returnTo);
    } catch (cause) {
      setPending(false);
      setError(cause instanceof Error ? cause.message : "Sign-in could not start.");
    }
  }

  return (
    <PublicFrame>
      <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-center">
        <section className="max-w-2xl">
          <div className="flex items-center gap-3 text-amber-300">
            <MoonStar aria-hidden="true" size={24} />
            <p className="text-xs font-semibold uppercase tracking-[0.22em]">Night Owl Learning</p>
          </div>
          <RouteHeading className="mt-6 max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Your academic work, ready when you are.
          </RouteHeading>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
            Sign in with your school account to open your verified degree plan and current learning context.
          </p>
        </section>

        <section aria-labelledby="sign-in-heading" className="border-t border-white/15 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <LockKeyhole aria-hidden="true" className="text-amber-300" size={22} />
          <h2 className="mt-4 text-xl font-semibold" id="sign-in-heading">School account</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">Night Owl will send you to the school identity service and return you here securely.</p>
          {error || auth.error ? <p className="mt-4 text-sm text-rose-300" role="alert">{error ?? auth.error}</p> : null}
          <Button className="mt-6 min-h-11 w-full bg-amber-400 text-slate-950 hover:bg-amber-300" disabled={pending || auth.status === "checking"} onClick={() => void signIn()}>
            {pending ? "Opening secure sign-in…" : "Sign in"}
            <ArrowRight aria-hidden="true" size={17} />
          </Button>
          <p className="mt-4 text-xs leading-5 text-slate-400">Authorization Code with PKCE protects this browser sign-in.</p>
        </section>
      </div>
    </PublicFrame>
  );
}
