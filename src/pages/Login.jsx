import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { appClient } from "@/api/appClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useTranslation } from "@/lib/i18n";


export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [unconfirmedEmail, setUnconfirmedEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const { t, lang } = useTranslation();
  // Post-login destination (e.g. the MCP OAuth consent page sends users here
  // with returnTo so the grant flow can resume). Same-origin paths only.
  const returnTo = safeReturnTo();
  const registerPath = "/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "");

  const requirePolicy = (action) => {
    if (loading) return;
    setError("");
    setUnconfirmedEmail("");
    setPendingAction(() => action);
    setPolicyOpen(true);
  };

  const continueAfterPolicy = () => {
    setPolicyOpen(false);
    const action = pendingAction;
    setPendingAction(null);
    action?.();
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      await appClient.auth.loginViaEmailPassword(email, password);
      navigate(returnTo, { replace: true });
    } catch (err) {
      if (err.code === "email_not_confirmed") {
        setUnconfirmedEmail(email.trim());
        setError(t("auth.emailUnconfirmed"));
      } else {
        setError(err.code === "invalid_credentials" ? t("auth.invalidCredentials") : err.message || t("auth.loginFailed"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    // OAuth identifies existing accounts first. Incomplete profiles land on
    // the requested page and get a centered welcome dialog from the app shell.
    setError(""); setLoading(true);
    try { await appClient.auth.loginWithProvider("google", returnTo); }
    catch (err) { setError(err.message || (lang === "en" ? "Google sign-in failed." : "เข้าสู่ระบบด้วย Google ไม่สำเร็จ")); setLoading(false); }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title={t("auth.welcome")}
      subtitle={t("auth.loginSubtitle")}
      policyOpen={policyOpen}
      onPolicyAccept={continueAfterPolicy}
      persistPolicyAcknowledgement
        onPolicyClose={() => { setPolicyOpen(false); setPendingAction(null); }}
      footer={
        <>
          {t("auth.noAccount")}{" "}
          <Link
            to={registerPath}
            className="text-primary font-medium hover:underline"
          >
            {t("auth.createAccount")}
          </Link>
        </>
      }
    >
      <Button
        variant="outline"
        className="w-full h-12 text-sm font-medium mb-6 text-foreground"
        onClick={() => requirePolicy(handleGoogle)}
        disabled={loading}
      >
        <GoogleIcon className="w-5 h-5 mr-2" />
        {t("auth.google")}
      </Button>

      

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground">{t("auth.or")}</span>
        </div>
      </div>

      {location.state?.emailVerified && !error && (
        <p role="status" className="mb-4 rounded-lg bg-muted p-3 text-sm">{t("auth.emailVerified")}</p>
      )}
      {error && (
        <div role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <p>{error}</p>
          {unconfirmedEmail && (
            <Link to={registerPath} state={{ emailToVerify: unconfirmedEmail }} className="mt-2 inline-block font-semibold underline">
              {t("auth.verifyEmail")}
            </Link>
          )}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); requirePolicy(handleSubmit); }} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="username"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              {t("auth.forgotPassword")}
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t("auth.loggingIn")}
            </>
          ) : (
            t("auth.login")
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}

