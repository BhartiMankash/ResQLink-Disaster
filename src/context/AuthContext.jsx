import { createContext, useContext, useState } from "react";
import { api } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("resqlink_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    try {
      const result = await api.login(email, password);
      if (result.success) {
        const userData = result.user;
        setUser(userData);
        localStorage.setItem("resqlink_user", JSON.stringify(userData));
        return { success: true, role: userData.role };
      }
      return { success: false, error: result.error || "Invalid credentials" };
    } catch {
      return { success: false, error: "Cannot connect to server" };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("resqlink_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
