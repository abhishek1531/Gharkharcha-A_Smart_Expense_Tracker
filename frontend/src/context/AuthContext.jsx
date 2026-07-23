import React, { createContext, useState, useEffect } from "react";
import authService from "../services/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("gk_user");
    const token = localStorage.getItem("gk_token");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem("gk_token", data.token);
    localStorage.setItem(
      "gk_user",
      JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        monthlyBudget: data.monthlyBudget,
        createdAt: data.createdAt,
      })
    );
    setUser({
      _id: data._id,
      name: data.name,
      email: data.email,
      monthlyBudget: data.monthlyBudget,
      createdAt: data.createdAt,
    });
    return data;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    localStorage.setItem("gk_token", data.token);
    localStorage.setItem(
      "gk_user",
      JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        monthlyBudget: data.monthlyBudget,
        createdAt: data.createdAt,
      })
    );
    setUser({
      _id: data._id,
      name: data.name,
      email: data.email,
      monthlyBudget: data.monthlyBudget,
      createdAt: data.createdAt,
    });
    return data;
  };

  const logout = () => {
    localStorage.removeItem("gk_token");
    localStorage.removeItem("gk_user");
    setUser(null);
  };

  const updateUserBudget = (monthlyBudget) => {
    setUser((prev) => {
      const updated = { ...prev, monthlyBudget };
      localStorage.setItem("gk_user", JSON.stringify(updated));
      return updated;
    });
  };

  // Profile Updated (Notifications requirement) - persists the freshly
  // updated name/details returned by PUT /api/auth/profile.
  const updateUserProfile = async (payload) => {
    const data = await authService.updateProfile(payload);
    setUser((prev) => {
      const updated = { ...prev, name: data.name, createdAt: data.createdAt || prev?.createdAt };
      localStorage.setItem("gk_user", JSON.stringify(updated));
      return updated;
    });
    return data;
  };

  // Profile Polish: Change Password - verifies the current password server-side
  // and swaps in the new one; does not touch the active session/token.
  const changePassword = async (payload) => {
    return authService.changePassword(payload);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUserBudget,
        updateUserProfile,
        changePassword,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
