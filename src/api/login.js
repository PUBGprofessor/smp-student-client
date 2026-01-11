import request from '@/utils/request'

//登录
export const loginApi = (data) => request.post(`/security/login?username=${data.username}&password=${data.password}`)