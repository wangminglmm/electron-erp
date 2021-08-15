import request from '@/utils/request';
import { getUsername } from '@/utils/localToken'

export async function queryCurrent(): Promise<any> {
  // return request('/user/info');
  return {
    data: {
      id: 1,
      name: await getUsername() || '',
      avatar: '',
      roles: [],
    }
  }
}

export async function getPermission() {
  return request('/rbac/getPermission', {method: 'post'});
}

export async function queryMessage(): Promise<any> {
  return request('/user/message');
}
