import request from '@/utils/request';

export async function queryCurrent(): Promise<any> {
  // return request('/user/info');
  return {
    data: {
      id: 1,
      name: 'mock name',
      avatar: '',
      roles: [],
      menus: []
    }
  }
}

export async function queryMessage(): Promise<any> {
  return request('/user/message');
}
