import request from '@/utils/request';

export async function fetchAreaList(params) {
  return request('/area', {
    params,
  });
}
// 编辑传入id
export async function editArea(params) {
  return request('/area/save', {
    method: 'POST',
    data: { ...params },
  });
}

// 删除
export async function deleteArea(params) {
  return request('/area/del', {
    method: 'POST',
    data: { ...params },
  });
}

