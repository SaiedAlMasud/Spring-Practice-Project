import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";

import type { LoginResponse } from "../types/auth";
import {
	getAccessToken,
	notifySessionExpired,
	setAccessToken,
} from "./tokenStore";

const API_URL =
	import.meta.env.VITE_API_URL ??
	(import.meta.env.PROD ? "/api" : "http://localhost:8080/api");

const api = axios.create({
	baseURL: API_URL,
	withCredentials: true,
	headers: {
		"Content-Type": "application/json",
	},
});

const refreshClient = axios.create({
	baseURL: API_URL,
	withCredentials: true,
});

let refreshPromise: Promise<LoginResponse> | null = null;

export const refreshSession = (): Promise<LoginResponse> => {
	if (!refreshPromise) {
		refreshPromise = refreshClient
			.post<LoginResponse>("/auth/refresh")
			.then((response) => {
				setAccessToken(response.data.token);
				return response.data;
			})
			.finally(() => {
				refreshPromise = null;
			});
	}
	return refreshPromise;
};

api.interceptors.request.use((config) => {
	const token = getAccessToken();

	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}

	return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
	(response) => response,
	async (error: AxiosError) => {
		const original = error.config as RetriableConfig | undefined;
		const isAuthCall = original?.url?.startsWith("/auth/") ?? false;

		if (
			error.response?.status === 401 &&
			original &&
			!original._retry &&
			!isAuthCall
		) {
			original._retry = true;

			try {
				const session = await refreshSession();
				original.headers.Authorization = `Bearer ${session.token}`;
				return api(original);
			} catch {
				setAccessToken(null);
				notifySessionExpired();
			}
		}

		return Promise.reject(error);
	},
);

export default api;
