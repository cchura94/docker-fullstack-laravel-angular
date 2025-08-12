// import type { User } from '../Types/User';
import axios from './../lib/axios';

export default {
    getClientes(page:number=1, limit:number=10, buscar:string='' ){
        return axios.get(`/entidad-comercial?page=${page}&limit=${limit}&search=${buscar}`)
    },
    guardarCliente(datos: any){
        return axios.post("/entidad-comercial", datos);
    },
    mostrarCliente(id: number){
        return axios.get(`/entidad-comercial/${id}`);
    },
    modificarCliente(id: number, datos: any){
        return axios.put(`/entidad-comercial/${id}`, datos);
    },
    eliminarCliente(id: number){
        return axios.delete(`/entidad-comercial/${id}`);
    }
}