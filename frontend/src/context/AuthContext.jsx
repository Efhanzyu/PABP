import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, configureApiAuth } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem("accessToken") || "",
  );
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    if (accessToken) {
      localStorage.setItem("accessToken", accessToken);
    } else {
      localStorage.removeItem("accessToken");
    }
  }, [accessToken]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  const refresh = async () => {
    try {
      const response = await api.post("/auth/refresh", {});
      setAccessToken(response.data.accessToken || "");
      setUser(response.data.user || null);
      return response.data.accessToken;
    } catch (_error) {
      setAccessToken("");
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    configureApiAuth(() => accessToken, refresh);
  }, [accessToken]);

  useEffect(() => {
    const bootstrap = async () => {
      if (!accessToken) {
        await refresh();
      }
      setBootstrapped(true);
    };
    bootstrap();
  }, []);

  const register = async (payload) => {
    const response = await api.post("/auth/register", payload);
    setAccessToken(response.data.accessToken || "");
    setUser(response.data.user || null);
  };

  const login = async (payload) => {
    const response = await api.post("/auth/login", payload);
    setAccessToken(response.data.accessToken || "");
    setUser(response.data.user || null);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout", {});
    } finally {
      setAccessToken("");
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({
      accessToken,
      user,
      bootstrapped,
      register,
      login,
      logout,
      refresh,
      isAuthenticated: Boolean(accessToken),
    }),
    [accessToken, user, bootstrapped],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
