import { useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { esAdministrador, esSuperAdmin, modulosDelUsuario } from '../utils/modulos';

/**
 * Qué módulos tiene el usuario, para mostrar u ocultar lo que la API va a aceptar o negar.
 * <pre>const { tiene } = useModulos(); … {tiene(14) && <BotonDeConceptos />}</pre>
 * Con varios ids basta uno, como en el servidor. El SuperAdmin tiene todos.
 */
export default function useModulos() {
  const user = useContext(AuthContext)?.user;
  const propios = useMemo(() => modulosDelUsuario(user), [user]);
  const superAdmin = esSuperAdmin(user);

  return {
    tiene: (...ids) => superAdmin || ids.flat().some((id) => propios.has(Number(id))),
    esSuperAdmin: superAdmin,
    esAdministrador: esAdministrador(user),
  };
}
