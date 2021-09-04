import { getAreaList } from './service';
import { useIntl } from 'umi';

// 列表字段
export const COLUMNS_KEYS = [
  'status',
  'forward_company',
  'client.name',
  // 'date',
  // 'client_code',
  // 'transport',
  // 'departure',
  // 'destination',
  // 'delivery_method',
  // 'recipient_info',
  // 'product_name',
  // 'category_id',
  // 'weight',
  // 'volume',
  // 'density',
  // 'unit_price',
  // 'item_count',
  // 'package_count',
  // 'charge_method',
  // 'product_value',
  // 'insurance_fee',
  // 'check_fee',
  // 'pack_method',
  // 'pack_fee',
  // 'advance_fee',
  // 'amount',
  // 'payment_method',
  // 'total_payment',
  // 'desc',
  // 'complete',
];

// 查询字段配置
export const SEARCH_CONFIG = () => {
  const { formatMessage } = useIntl();
  return {
    client_code: {
      hideInSearch: false,
      // width: 150,
      order: 100,
    },
    'client.name': {
      hideInSearch: false,
      // width: 150,
    },
    'client.phone': {
      hideInSearch: false,
    },
    status: {
      hideInSearch: false,
      valueEnum: {
        '0': {
          text: formatMessage({ id: 'page.cargoManagement.options.status_1' }),
          color: '#ff7955',
        },
        '1': {
          text: formatMessage({ id: 'page.cargoManagement.options.status_2' }),
          color: 'yellow',
        },
        '2': {
          text: formatMessage({ id: 'page.cargoManagement.options.status_3' }),
          color: '#3af',
        },
        '3': {
          text: formatMessage({ id: 'page.cargoManagement.options.status_4' }),
          color: 'green',
        },
      },
    },
    category_id: {
      hideInSearch: false,
      valueEnum: {
        '1': {
          text: formatMessage({
            id: 'page.cargoManagement.options.category_1',
          }),
        },
        '2': {
          text: formatMessage({
            id: 'page.cargoManagement.options.category_2',
          }),
        },
        '3': {
          text: formatMessage({
            id: 'page.cargoManagement.options.category_3',
          }),
        },
        '4': {
          text: formatMessage({
            id: 'page.cargoManagement.options.category_4',
          }),
        },
        '5': {
          text: formatMessage({
            id: 'page.cargoManagement.options.category_5',
          }),
        },
      },
    },
    transport: {
      hideInSearch: false,
      valueEnum: {
        '1': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_1',
          }),
        },
        '2': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_2',
          }),
        },
        '3': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_3',
          }),
        },
        '4': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_4',
          }),
        },
        '5': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_5',
          }),
        },
        '6': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_6',
          }),
        },
        '7': {
          text: formatMessage({
            id: 'page.cargoManagement.options.transport_7',
          }),
        },
      },
    },
    departure: {
      hideInSearch: false,
      valueType: 'select',
      request: () => requestAreaList(1),
      params: {},
    },
    destination: {
      hideInSearch: false,
      valueType: 'select',
      request: () => requestAreaList(2),
      params: {},
    },
    forward_company: {
      hideInSearch: false,
    },
    charge_method: {
      valueEnum: {
        '1': {
          text: formatMessage({
            id: 'page.cargoManagement.options.charge_method_1',
          }),
        },
        '2': {
          text: formatMessage({
            id: 'page.cargoManagement.options.charge_method_2',
          }),
        },
      },
    },
    delivery_method: {
      valueEnum: {
        '1': {
          text: formatMessage({
            id: 'page.cargoManagement.options.delivery_method_1',
          }),
        },
        '2': {
          text: formatMessage({
            id: 'page.cargoManagement.options.delivery_method_2',
          }),
        },
      },
    },
    payment_method: {
      valueEnum: {
        '1': {
          text: formatMessage({
            id: 'page.cargoManagement.options.payment_method_1',
          }),
        },
        '2': {
          text: formatMessage({
            id: 'page.cargoManagement.options.payment_method_2',
          }),
        },
      },
    },
    complete: {
      hideInSearch: false,
      valueEnum: {
        '0': {
          text: formatMessage({
            id: 'page.cargoManagement.options.complete_0',
          }),
        },
        '1': {
          text: formatMessage({
            id: 'page.cargoManagement.options.complete_1',
          }),
        },
      },
    },
    product_name: {
      //width: 150,
    },
    recipient_info: {
      //width: 280,
    },
  };
};

export const requestAreaList = async type => {
  const data = await getAreaList({ type });
  return data.data.data.map(item => {
    return { label: item.area, value: item.area };
  });
};
