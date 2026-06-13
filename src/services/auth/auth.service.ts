// Escenario D — token JWT persistido en localStorage para compartir la sesión
// entre pestañas (un solo login). El header Authorization lo añade el authLink
// (HTTP) y connectionParams (WebSocket) leyendo getToken(). Es suscribible para
// que la UI (useSyncExternalStore) reaccione a login/logout sin estado espejo.

const KEY = "aw_jwt";

function read(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KEY);
}

// Caché en memoria, sembrada desde storage al cargar el módulo en el navegador.
let token: string | null = read();

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

export const authService = {
  setToken: (t: string) => {
    token = t;
    if (typeof window !== "undefined") window.localStorage.setItem(KEY, t);
    emit();
  },
  getToken: () => token ?? read(),
  clearToken: () => {
    token = null;
    if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
    emit();
  },
  isAuthenticated: () => Boolean(token ?? read()),
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
