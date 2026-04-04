import { api } from '../../api'
import type 
{ 
    BrandListResponseDto
} 
from '../../types/brand/Brand'


export const getBrandListApi = async() : Promise<BrandListResponseDto[]> => {
    const{ data } = await api.get<BrandListResponseDto[]>('/brand/list')
    return data;
}
