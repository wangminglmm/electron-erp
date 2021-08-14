import request from '@/utils/request';

export async function fetchAllMenu() {
  return request('/rbac/getMenu', {
    method: 'POST',
  });
}
