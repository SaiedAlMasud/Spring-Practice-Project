let accessToken: string | null = null;
let sessionExpiredHandler: (() => void) | null = null;

export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | null) => {
	accessToken = token;
};

export const setSessionExpiredHandler = (handler: (() => void) | null) => {
	sessionExpiredHandler = handler;
};

export const notifySessionExpired = () => {
	sessionExpiredHandler?.();
};
