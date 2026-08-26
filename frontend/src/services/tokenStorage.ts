const ACCESS_TOKEN_KEY = "elite_inventory_access_token";

export const tokenStorage = {
  getToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  setToken(token: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  removeToken(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  },
};