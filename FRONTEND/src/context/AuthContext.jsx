import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useAuth as useClerkAuth,
  useClerk,
  useUser,
} from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api, { setAuthTokenProvider, setStoredAuthToken } from "../services/api";
import { AuthContext, CLERK_PUBLISHABLE_KEY } from "./useAuth";
import {
  clearGuestLinkStorage,
  readGuestLinkIds,
} from "../utils/guestLinks";

async function claimStoredGuestLinks(queryClient) {
  const shortIds = readGuestLinkIds();
  if (shortIds.length === 0) return;

  try {
    const response = await api.post("/short_url/claim", { shortIds });
    const claimedCount = response.data?.data?.claimedCount || 0;
    clearGuestLinkStorage();

    if (claimedCount > 0) {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["my-urls"] });
      toast.success(
        `Saved ${claimedCount} guest ${
          claimedCount === 1 ? "link" : "links"
        } to your account`,
      );
    }
  } catch {
    // Keep IDs in storage if network/server failed so a future session can retry.
  }
}

function ClerkAuthProvider({ children }) {
  const { isLoaded: authLoaded, isSignedIn, getToken } = useClerkAuth();
  const { isLoaded: userLoaded, user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const queryClient = useQueryClient();
  const claimedForUserRef = useRef("");

  useEffect(() => {
    setAuthTokenProvider(() => getToken());
    return () => setAuthTokenProvider(null);
  }, [getToken]);

  const user = useMemo(() => {
    if (!isSignedIn || !clerkUser) return null;
    const primaryEmail =
      clerkUser.primaryEmailAddress?.emailAddress ||
      clerkUser.emailAddresses?.[0]?.emailAddress ||
      "";
    const fullName =
      clerkUser.fullName ||
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      clerkUser.username ||
      primaryEmail.split("@")[0] ||
      "Account";

    return {
      id: clerkUser.id,
      name: fullName,
      email: primaryEmail,
      avatar: clerkUser.imageUrl,
    };
  }, [isSignedIn, clerkUser]);

  useEffect(() => {
    if (!user?.id) {
      claimedForUserRef.current = "";
      return;
    }
    if (claimedForUserRef.current === user.id) return;
    claimedForUserRef.current = user.id;
    claimStoredGuestLinks(queryClient);
  }, [user?.id, queryClient]);

  const loading = !authLoaded || (Boolean(isSignedIn) && !userLoaded);

  const logout = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const value = useMemo(
    () => ({
      user,
      loading,
      logout,
      isClerkEnabled: true,
    }),
    [user, loading, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function LegacyAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      claimStoredGuestLinks(queryClient);
    }
  }, [user, queryClient]);

  const checkAuth = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data?.user || null);
    } catch {
      setStoredAuthToken("");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    setStoredAuthToken(response.data?.token || "");
    setUser(response.data?.user || null);
    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    setStoredAuthToken(response.data?.token || "");
    setUser(response.data?.user || null);
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setStoredAuthToken("");
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    checkAuth,
    isClerkEnabled: false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const AuthProvider = ({ children }) => {
  if (CLERK_PUBLISHABLE_KEY) {
    return <ClerkAuthProvider>{children}</ClerkAuthProvider>;
  }
  return <LegacyAuthProvider>{children}</LegacyAuthProvider>;
};
