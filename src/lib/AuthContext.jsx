import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from "react";
import { appClient } from "@/api/appClient";
import { supabase } from "@/lib/supabaseClient";

import { discardAssessmentDraftForOtherUser } from "@/lib/assessmentDraft";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  const sessionUserId = useRef(undefined);
  const hydratedUserId = useRef(null);
  const revision = useRef(0);

  const applyUser = useCallback((nextUser) => {
    hydratedUserId.current = nextUser?.id ?? null;
    setUser(nextUser);
    setIsAuthenticated(Boolean(nextUser));
  }, []);

  const checkUserAuth = useCallback(async () => {
    const request = ++revision.current;
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (request !== revision.current) return;
      if (sessionError) {
        const message = `${sessionError.message || ""} ${sessionError.code || ""}`.toLowerCase();
        if (message.includes("refresh token") || message.includes("invalid_grant")) {
          await supabase.auth.signOut({ scope: "local" });
          if (request !== revision.current) return;
          applyUser(null);
          setAuthError(null);
          return;
        }
        throw sessionError;
      }

      if (!sessionData.session?.user?.id) {
        applyUser(null);
        setAuthError(null);
        return;
      }

      const nextUser = await appClient.auth.me();
      if (request !== revision.current) return;
      applyUser(nextUser);
      setAuthError(null);
    } catch (error) {
      if (request !== revision.current) return;
      // Keep the current profile during a transient resync failure for the same account.
      if (hydratedUserId.current !== sessionUserId.current) applyUser(null);
      setAuthError(error?.message || null);
    } finally {
      if (request === revision.current) setIsLoadingAuth(false);
    }
  }, [applyUser]);

  useEffect(() => {
    let hydrateTimer;
    let returnTimer;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const userId = session?.user?.id ?? null;
      const accountChanged = sessionUserId.current !== userId;
      sessionUserId.current = userId;
      if (accountChanged) {
        revision.current++;
        window.clearTimeout(hydrateTimer);
        window.clearTimeout(returnTimer);
        discardAssessmentDraftForOtherUser(userId);
        applyUser(null);
      }
      if (!userId) {
        setIsLoadingAuth(false);
        setAuthError(null);
        return;
      }

      if (accountChanged) setIsLoadingAuth(true);
      if (accountChanged || event === "USER_UPDATED" || event === "PASSWORD_RECOVERY" || hydratedUserId.current !== userId) {
        // Defer Supabase calls until after its synchronous auth callback returns.
        window.clearTimeout(hydrateTimer);
        hydrateTimer = window.setTimeout(() => { void checkUserAuth(); }, 0);
      }

      if (event === "SIGNED_IN") {
        const pending = sessionStorage.getItem("safespace_auth_return_to");
        if (pending) {
          sessionStorage.removeItem("safespace_auth_return_to");
          returnTimer = window.setTimeout(() => {
            window.location.hash = pending;
          }, 100);
        }
      }
    });

    return () => {
      revision.current++;
      sessionUserId.current = undefined;
      window.clearTimeout(hydrateTimer);
      window.clearTimeout(returnTimer);
      listener.subscription.unsubscribe();
    };
  }, [applyUser, checkUserAuth]);

  const logout = async () => {
    await appClient.auth.logout();
    applyUser(null);
  };

  const navigateToLogin = () => appClient.auth.redirectToLogin(window.location.hash.replace(/^#/, "") || "/");

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoadingAuth,
        isLoadingPublicSettings: false,
        authError,
        appPublicSettings: null,
        authChecked: !isLoadingAuth,
        logout,
        navigateToLogin,
        checkUserAuth,
        checkAppState: checkUserAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
};

