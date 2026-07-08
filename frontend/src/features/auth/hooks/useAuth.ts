import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/app/store";
import { authApi } from "../api/authApi";
import { setCredentials, logout as logoutAction, setUser, finishBootstrap } from "../authSlice";
import { useToast } from "@/hooks/useToast";

export const useAuth = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user, isAuthenticated, isBootstrapping } = useSelector((state: RootState) => state.auth);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (payload: any) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authApi.login(payload);
      const { accessToken, user: userData } = response.data.data;
      dispatch(setCredentials({ accessToken, user: userData }));
      toast.success("Welcome back! Successfully logged in.");
      return response.data.data;
    } catch (err: any) {
      const errMsg = err.response?.data?.message ?? "Failed to login. Please check your credentials.";
      setError(errMsg);
      toast.error(errMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: any) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authApi.register(payload);
      const { accessToken, user: userData } = response.data.data;
      dispatch(setCredentials({ accessToken, user: userData }));
      toast.success("Account created successfully!");
      return response.data.data;
    } catch (err: any) {
      const errMsg = err.response?.data?.message ?? "Registration failed. Please try again.";
      setError(errMsg);
      toast.error(errMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      // Ignore API logout error, proceed to clear local credentials
    } finally {
      dispatch(logoutAction());
      toast.info("Logged out successfully.");
    }
  };

  const bootstrap = async () => {
    try {
      const response = await authApi.me();
      dispatch(setUser(response.data.data));
    } catch (err) {
      dispatch(finishBootstrap());
    }
  };

  const updateUser = (userData: any) => {
    dispatch(setUser(userData));
  };

  return {
    user,
    isAuthenticated,
    isBootstrapping,
    isLoading,
    error,
    login,
    register,
    logout,
    bootstrap,
    updateUser,
  };
};
