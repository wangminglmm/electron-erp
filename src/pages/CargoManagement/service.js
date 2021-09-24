import request from '@/utils/request';
import { notification, message } from 'antd';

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
export async function getDownloadUrl(file_url, targetPath) {
  // return request('/static/excel/orders.xls?v='+new Date().getTime(), {
  //   method: 'POST',
  //   data: {},
  // });
  // Save variable to know progress
  // var received_bytes = 0;
  // var total_bytes = 0;
  // var _request = require('request');
  // var fs = require('fs');
  // var req = _request(file_url,{
  //     method: 'GET'
  // });
  // var out = fs.createWriteStream(targetPath);
  // req.pipe(out);
  // req.on('response', function ( data ) {
  //     // Change the total bytes value to get progress later.
  //     total_bytes = parseInt(data.headers['content-length' ]);
  // });
  // req.on('data', function(chunk) {
  //     // Update the received bytes
  //     received_bytes += chunk.length;
  //     showProgress(received_bytes, total_bytes);
  // });
  // req.on('end', function() {
  //   notification.success({
  //     description: '下载完成',
  //     message: '下载完成',
  //   });
  // });
}

function showProgress(received, total) {
  var percentage = (received * 100) / total;
  console.log(
    percentage + '% | ' + received + ' bytes out of ' + total + ' bytes.',
  );
}
// 导入

export async function importExcel(formData) {
  return request('/orders/import', {
    method: 'POST',
    requestType: 'form',
    body: formData,
  });
}

// 修改订单状态

export async function saveState(data) {
  return request('/orders/saveState', {
    method: 'POST',
    data: data,
  });
}
