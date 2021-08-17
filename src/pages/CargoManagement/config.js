import { getAreaList } from './service';
import { useIntl } from "umi";

// 列表字段
export const COLUMNS_KEYS = [
  'name', 'phone', 'shippingMark', 'customerType', 'tabulateDate', 'client_code', 'transport',
  'departure', 'destination', 'forward_company', 'recipient_info', 'date',
  'delivery_method', 'product_name', 'category_id', 'item_count', 'package_count', 'weight',
  'volume', 'density', 'insurance_fee', 'check_fee', 'pack_method', 'pack_fee', 'amount',
  'advance_fee', 'payment_method', 'total_payment', 'desc', 'state']

// 查询字段配置
export const SEARCH_CONFIG = () => {
  const { formatMessage } = useIntl();
  return {
    'name': {
      hideInSearch: false
    },
    'shippingMark': {
      hideInSearch: false
    },
    'tabulateDate': {
      hideInSearch: false,
      valueType: 'dateRange',
      search: {
        transform: (value) => ({
          startTime: value[0],
          endTime: value[1],
        }),
      }
    },
    'state': {
      hideInSearch: false,
      valueEnum: {
        '1': {
          text: formatMessage({id: 'page.cargoManagement.options.state_1'}),
        },
        '2': {
          text: formatMessage({id: 'page.cargoManagement.options.state_2'}),
        },
        '3': {
          text: formatMessage({id: 'page.cargoManagement.options.state_3'}),
        },
      },
    },
    'date': {
      hideInSearch: false,
      valueType: 'date',
    },
    'category_id': {
      hideInSearch: false,
      valueEnum: {
        '1': {
          text: formatMessage({id: 'page.cargoManagement.options.category_1'}),
        },
        '2': {
          text: formatMessage({id: 'page.cargoManagement.options.category_2'}),
        },
        '3': {
          text: formatMessage({id: 'page.cargoManagement.options.category_3'}),
        },
        '4': {
          text: formatMessage({id: 'page.cargoManagement.options.category_4'}),
        },
        '5': {
          text: formatMessage({id: 'page.cargoManagement.options.category_5'}),
        },
      },
    },
    'transport': {
      hideInSearch: false,
      valueEnum: {
        '1': {
          text: formatMessage({id: 'page.cargoManagement.options.transport_1'}),
        },
        '2': {
          text: formatMessage({id: 'page.cargoManagement.options.transport_2'}),
        },
        '3': {
          text: formatMessage({id: 'page.cargoManagement.options.transport_3'}),
        },
        '4': {
          text: formatMessage({id: 'page.cargoManagement.options.transport_4'}),
        },
        '5': {
          text: formatMessage({id: 'page.cargoManagement.options.transport_5'}),
        },
        '5': {
          text: formatMessage({id: 'page.cargoManagement.options.transport_6'}),
        }
      },
    },
    'departure': {
      hideInSearch: false,
      valueType: 'select',
      request: () => requestAreaList(),
      params: {},
    },
    'destination': {
      hideInSearch: false,
      valueType: 'select',
      request: () => requestAreaList(),
      params: {},
    },
    'forward_company': {
      hideInSearch: false
    }
  }
}

export const requestAreaList = async () => {
  const data = await getAreaList()
  return data.data.data.map(item => {
    return { label: item.area, value: item.id}
  })
}





