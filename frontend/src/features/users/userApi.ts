import api from "../../services/api";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UpdateUserStatusPayload,
  UserResponse,
  UsersResponse,
} from "../../types/user";

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: boolean;
}

export const getUsers = async (
  params?: GetUsersParams,
): Promise<UsersResponse> => {
  const response = await api.get<UsersResponse>("/users/get-all", {
    params,
  });

  return response.data;
};

export const getUserById = async (id: string): Promise<UserResponse> => {
  const response = await api.get<UserResponse>(`/users/${id}`);

  return response.data;
};

export const createUser = async (
  data: CreateUserPayload,
): Promise<UserResponse> => {
  const response = await api.post<UserResponse>("/users/create", data);

  return response.data;
};

export const updateUser = async (
  id: string,
  data: UpdateUserPayload,
): Promise<UserResponse> => {
  const response = await api.put<UserResponse>(`/users/${id}`, data);

  return response.data;
};

export const updateUserStatus = async (
  id: string,
  data: UpdateUserStatusPayload,
): Promise<UserResponse> => {
  const response = await api.patch<UserResponse>(`/users/${id}/status`, data);

  return response.data;
};

export const deleteUser = async (id: string): Promise<UserResponse> => {
  const response = await api.delete<UserResponse>(`/users/${id}`);

  return response.data;
};
