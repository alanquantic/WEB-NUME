// Panel, login y flujos de cuenta no muestran promociones.
const HIDDEN_PREFIXES = [
  '/perfil',
  '/admin',
  '/login',
  '/registro',
  '/olvide-contrasena',
  '/restablecer-contrasena',
  '/verificar-correo'
]

export function hidesPromotions(pathname: string | null): boolean {
  return HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix))
}
