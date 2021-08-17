import { getAreaList } from './service';
// 列表字段
export const COLUMNS_KEYS = [
  'name', 'phone', 'shippingMark', 'customerType', 'tabulateDate', 'client_code', 'transport',
  'departure', 'destination', 'forward_company', 'recipient_info', 'date',
  'delivery_method', 'product_name', 'category_id', 'item_count', 'package_count', 'weight',
  'volume', 'density', 'insurance_fee', 'check_fee', 'pack_method', 'pack_fee', 'amount',
  'advance_fee', 'payment_method', 'total_payment', 'desc', 'state']

// 查询字段配置
export const SEARCH_CONFIG = {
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
        text: '已入库',
      },
      '2': {
        text: '已出库',
      },
      '3': {
        text: '已到达',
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
        text: '小百货',
      },
      '2': {
        text: '大百货',
      },
      '3': {
        text: '服装',
      },
      '4': {
        text: '鞋子',
      },
      '5': {
        text: '特殊货品',
      },
    },
  },
  'transport': {
    hideInSearch: false,
    valueEnum: {
      '1': {
        text: '特快',
      },
      '2': {
        text: '普快',
      },
      '3': {
        text: '慢路',
      },
      '4': {
        text: '铁路',
      },
      '5': {
        text: '海运',
      },
      '5': {
        text: '汽运',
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
    hideInSearch: false,
    valueType: 'select',
    request: () => requestCompanyList(),
    params: {},
  }
}

const requestAreaList = async () => {
  const data = await getAreaList()
  return data.data.data.map(item => {
    return { label: item.area, value: item.id}
  })
}

const requestCompanyList = async () => {
  const data = await getAreaList()
  return data.data.data.map(item => {
    return { label: item.area, value: item.id}
  })
}





