import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("expense_token");
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .getMe()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem("expense_token");
        localStorage.removeItem("expense_user");
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (userData, token) => {
    setUser(userData);
    localStorage.setItem("expense_token", token);
    localStorage.setItem("expense_user", JSON.stringify(userData));
  };

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    saveSession(res.data, res.token);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await authApi.signup({ name, email, password });
    saveSession(res.data, res.token);
    return res;
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("expense_user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("expense_token");
    localStorage.removeItem("expense_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
