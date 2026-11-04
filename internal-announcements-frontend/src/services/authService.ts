import api from "./api";
import type { LoginRequest, LoginResponse } from "../types/auth";

export const loginUser = async (
	request: LoginRequest,
): Promise<LoginResponse> => {
	const response = await api.post<LoginResponse>("/auth/login", request);

	return response.data;
};

export const logoutUser = async (): Promise<void> => {
	await api.post("/auth/logout");
};
