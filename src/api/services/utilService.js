import { mantenimientoApi } from '../axios.config';
import { UTIL_ENDPOINTS } from '../endpoints';

const utilService = {
  numeroALetras: async (numero, moneda = 'S/.') => {
    const res = await mantenimientoApi.get(UTIL_ENDPOINTS.NUMERO_A_LETRAS(numero, moneda));
    return res.data?.letras ?? res.data ?? '';
  },
};

export default utilService;
