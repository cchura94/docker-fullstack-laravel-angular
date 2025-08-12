// import type { User } from '../Types/User';
import axios from './../lib/axios';

export default {
    getNota(page:number=1, limit:number=10, buscar:string='' ){
        return axios.get(`/nota?page=${page}&limit=${limit}&search=${buscar}`)
    },
    guardarNota(datos: any){
        return axios.post("/nota", datos);
    },
    mostrarNota(id: number){
        return axios.get(`/nota/${id}`);
    },
    modificarNota(id: number, datos: any){
        return axios.put(`/nota/${id}`, datos);
    },
    eliminarNota(id: number){
        return axios.delete(`/nota/${id}`);
    }
}