import request from '@/utils/request';

export async function fetchRoleList(params) {
  return request('/rbac/getRoleList', {
    params,
  });
}
// 编辑传入id
export async function addRole(params) {
  return request('/rbac/createRole', {
    method: 'POST',
    data: { ...params },
  });
}

export async function deleteRole(params) {
  return request('/rbac/delRole', {
    method: 'POST',
    data: { ...params },
  });
}
