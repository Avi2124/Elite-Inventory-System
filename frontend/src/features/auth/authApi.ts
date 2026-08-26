import api from "../../services/api";
import type { LoginRequest, LoginResponse, RegisterRequest} from "../../types/auth";

export const register = async (data: RegisterRequest) => {
  const response = await api.post("/auth/register", data);

  return response.data;
};

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/auth/login", data);

  return response.data;
};

export const refreshToken = async () => {
  const response = await api.post("/auth/refresh-token");

  return response.data;
};

export const logout = async () => {
  const response = await api.post("/auth/logout");

  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/auth/profile");

  return response.data;
};
