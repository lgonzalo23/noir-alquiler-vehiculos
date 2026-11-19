export function jwtPrueba(exp: number, firma = 'prueba'): string {
  const payload = btoa(JSON.stringify({ exp }))
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return 'eyJhbGciOiJIUzI1NiJ9.' + payload + '.' + firma;
}

const exp = Math.floor(Date.now() / 1000) + 3600;
export const TOKEN_USER = jwtPrueba(exp, 'prueba-user');
export const TOKEN_ADMIN = jwtPrueba(exp, 'prueba-admin');
