// Escenario D — token JWT en memoria (fuera de localStorage y del bundle).
// El header Authorization lo añade el authLink de Apollo leyendo getToken().

let token: string | null = null;

export const authService = {
  setToken: (t: string) => {
    token = t;
  },
  getToken: () => token,
  clearToken: () => {
    token = null;
  },
  isAuthenticated: () => token !== null,
};
