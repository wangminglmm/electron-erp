import request from '@/utils/request';

// 获取货物列表
export async function fetchCargoList(params) {
  return request('/orders/', {
    method: 'POST',
    data: params,
  });
}

// 获取地区列表
export async function getAreaList(params) {
  return request('/area', {
    params,
  });
}

// 获取客户列表
export async function getCustomerList(params) {
  return request('/client', {
    params,
  });
}



// 新增
export async function addData(params) {
  return request('/orders/saveAll', {
    method: 'POST',
    data: params,
  });
}

// 编辑
export async function editData(params) {
  return request('/orders/save', {
    method: 'POST',
    data: params,
  });
}
// 删除
export async function deleteData(params) {
  return request('/orders/del', {
    method: 'POST',
    data: params,
  });
}

// 删除
export async function exportData(params) {
  return request('/orders/export', {
    method: 'POST',
    data: params,
  });
}

// 获取下载模版地址
export async function getDownloadUrl(params) {
  return request('/static/excel/orders.xls', {
    method: 'POST',
    data: {},
  });
}

// 导入

export async function importExcel(formData) {
  return request('/orders/import', {
    method: 'POST',
    requestType: 'form',
    body: formData
  })
}

// 修改订单状态

export async function saveState(data) {
  return request('/orders/saveState', {
    method: 'POST',
    data: data
  })
}
