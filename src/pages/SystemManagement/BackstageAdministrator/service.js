import request from '@/utils/request';

export async function fetchUserList(params) {
  return request('/rbac/getUserList', {
    params,
  });
}
// 编辑传入id
export async function addUser(params) {
  return request('/rbac/createUser', {
    method: 'POST',
    data: { ...params },
  });
}

export async function deleteUser(params) {
  return request('/rbac/delUser', {
    method: 'POST',
    data: { ...params },
  });
}
