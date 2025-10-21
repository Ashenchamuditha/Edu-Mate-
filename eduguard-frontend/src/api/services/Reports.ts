import api from '../config';
import { AxiosResponse } from 'axios';


// get user role stats
export const getUserRoleStats = () : Promise<AxiosResponse<any>> => {
    return api.get<any>('/report/roleStats');
}

