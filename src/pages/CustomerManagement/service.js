import request from '@/utils/request';

export async function fetchCustomerList(params) {
  return request('/client', {
    params,
  });
}
// 编辑传入id
export async function editCustomer(params) {
  return request('/client/save', {
    method: 'POST',
    data: { ...params },
  });
}

// 删除
export async function deleteCustomer(params) {
  return request('/client/del', {
    method: 'POST',
    data: { ...params },
  });
}
