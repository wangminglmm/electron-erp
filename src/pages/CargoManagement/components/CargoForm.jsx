import {
  Button,
  message,
  Modal,
  Tree,
  Form,
  Divider,
  Input,
  Upload,
} from 'antd';
import React, {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { connect, useIntl, Dispatch } from 'umi';
import ProTable from '@ant-design/pro-table';
import ProForm, {
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormDatePicker,
  ProFormTextArea,
  ProFormRadio,
} from '@ant-design/pro-form';
import {
  COLUMNS_KEYS,
  SEARCH_KEYS,
  SEARCH_CONFIG,
  requestAreaList,
} from '../config';
import moment from 'moment';
import { getCustomerList } from '../service';
import { getDoubleMessage } from '@/utils/utils';
const CargoForm = forwardRef((props, ref) => {
  const { formatMessage } = useIntl();
  const formRef = useRef();
  const customerListRef = useRef();
  // 计算
  const handleCalc = type => {
    const values = formRef.current.getFieldsValue();
    const {
      amount,
      volume,
      weight,
      charge_method,
      unit_price,
      check_fee, // 验货费
      insurance_fee, // 保险费
      advance_fee, // 垫付费
      pack_fee, // 打包费
      product_value,
    } = values;
    const calc_config = {
      density: () => {
        // 密度
        let density = '0';
        if (weight && volume) {
          density = (Number(weight) / Number(volume)).toFixed(2);
        }
        formRef.current.setFieldsValue({ density: density });
      },
      amount: () => {
        // 总费用
        let amount = 0;
        if (charge_method == '2') {
          // 体积
          amount = unit_price * volume;
        } else {
          amount = unit_price * weight;
        }
        formRef.current.setFieldsValue({ amount: amount + '' || '0' });
      },
      total_payment: () => {
        // 总应付款
        let total_payment =
          Number(amount) +
          Number(check_fee) +
          Number(insurance_fee) +
          Number(advance_fee) +
          Number(pack_fee);
        formRef.current.setFieldsValue({
          total_payment: total_payment + '' || '0',
        });
      },
      insurance_fee: () => {
        // 保险费
        let kg_val = product_value / weight;
        let percent = 0.01;
        if (kg_val < 20) {
          percent = 0.01;
        } else if (kg_val <= 30) {
          percent = 0.02;
        } else {
          percent = 0.03;
        }
        let insurance_fee = percent * product_value;
        formRef.current.setFieldsValue({
          insurance_fee: insurance_fee + '' || '0',
        });
      },
    };
    calc_config[type]();
  };
  // 数据类型转换
  const conversionType = () => {
    const keys = [
      'transport',
      'category_id',
      'charge_method',
      'payment_method',
    ];
    return keys.reduce((obj, key) => {
      const val = props.currentRow[key];
      obj[key] = val == undefined ? '' : `${val}`;
      return obj;
    }, {});
  };

  // 获取客户列表
  const requestCustomerList = async () => {
    const data = await getCustomerList();
    const res = data.data.data.map(item => {
      return { ...item, label: item.name, value: item.id };
    });
    customerListRef.current = res;
    return res;
  };
  return (
    <div>
      <ModalForm
        title={
          props.currentRow
            ? formatMessage({ id: 'page.common.column.operate.edit' })
            : formatMessage({ id: 'page.common.column.operate.add' })
        }
        width="800px"
        layout="horizontal"
        labelWidth="82px"
        visible={props.showEditModal}
        destroyOnClose
        formRef={formRef}
        modalProps={{
          onCancel: () => {
            Modal.confirm({
              title: formatMessage({
                id: 'page.cargoManagement.confirm.cancel',
              }),
              onOk: async () => {
                props.setShowEditModal(false);
              },
            });
          },
        }}
        onFinish={async value => {
          const { client_id } = value;
          const client_name = customerListRef.current?.find(
            item => item.id === client_id,
          )?.name;
          props.editTableList({ ...value, client_name });
          props.setShowEditModal(false);
          formRef.current?.resetFields();
        }}
        initialValues={{
          ...props.currentRow,
          ...conversionType(),
          charge_method: props.currentRow?.charge_method || '1',
        }}
      >
        <ProForm.Group>
          <ProFormSelect
            name="client_id"
            label={formatMessage({
              id: 'page.cargoManagement.column.client.name',
            })}
            params={{}}
            valueType="select"
            request={requestCustomerList}
          />
          <ProFormDatePicker
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="date"
            label={formatMessage({
              id: 'page.cargoManagement.column.date',
            })}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="client_code"
            label={formatMessage({
              id: 'page.cargoManagement.column.client_code',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="transport"
            label={formatMessage({
              id: 'page.cargoManagement.column.transport',
            })}
            params={{}}
            valueType="select"
            options={[
              {
                value: '1',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_1',
                  onText: true,
                }),
              },
              {
                value: '2',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_2',
                  onText: true,
                }),
              },
              {
                value: '3',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_3',
                  onText: true,
                }),
              },
              {
                value: '4',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_4',
                  onText: true,
                }),
              },
              {
                value: '5',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_5',
                  onText: true,
                }),
              },
              {
                value: '6',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_6',
                  onText: true,
                }),
              },
              {
                value: '7',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.transport_7',
                  onText: true,
                }),
              },
            ]}
          />
          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="departure"
            label={formatMessage({
              id: 'page.cargoManagement.column.departure',
            })}
            params={{}}
            valueType="select"
            request={() => requestAreaList(1)}
          />
          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="destination"
            label={formatMessage({
              id: 'page.cargoManagement.column.destination',
            })}
            params={{}}
            valueType="select"
            request={() => requestAreaList(2)}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="delivery_method"
            label={formatMessage({
              id: 'page.cargoManagement.column.delivery_method',
            })}
            params={{}}
            valueType="select"
            options={[
              {
                value: '1',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.delivery_method_1',
                  onText: true,
                }),
              },
              {
                value: '2',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.delivery_method_2',
                  onText: true,
                }),
              },
            ]}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="forward_company"
            label={formatMessage({
              id: 'page.cargoManagement.column.forward_company',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormTextArea
            fieldProps={{
              autoSize: {
                minRows: 1,
              },
            }}
            width="550px"
            label={formatMessage({
              id: 'page.cargoManagement.column.recipient_info',
            })}
            name="recipient_info"
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="product_name"
            label={formatMessage({
              id: 'page.cargoManagement.column.product_name',
            })}
          />
          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="category_id"
            label={formatMessage({
              id: 'page.cargoManagement.column.category_id',
            })}
            params={{}}
            valueType="select"
            options={[
              {
                value: '1',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.category_1',
                  onText: true,
                }),
              },
              {
                value: '2',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.category_2',
                  onText: true,
                }),
              },
              {
                value: '3',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.category_3',
                  onText: true,
                }),
              },
              {
                value: '4',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.category_4',
                  onText: true,
                }),
              },
              {
                value: '5',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.category_5',
                  onText: true,
                }),
              },
            ]}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="140px"
            name="weight"
            label={formatMessage({
              id: 'page.cargoManagement.column.weight',
            })}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="140px"
            name="volume"
            label={formatMessage({
              id: 'page.cargoManagement.column.volume',
            })}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="210px"
            name="density"
            label={formatMessage({
              id: 'page.cargoManagement.column.density',
            })}
            fieldProps={{
              addonAfter: (
                <Button type="link" onClick={() => handleCalc('density')}>
                  {formatMessage({
                    id: 'page.cargoManagement.button.calc',
                  })}
                </Button>
              ),
            }}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="item_count"
            label={formatMessage({
              id: 'page.cargoManagement.column.item_count',
            })}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="package_count"
            label={formatMessage({
              id: 'page.cargoManagement.column.package_count',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormRadio.Group
            rules={[
              {
                required: true,
              },
            ]}
            initialValue="1"
            name="charge_method"
            label={formatMessage({
              id: 'page.cargoManagement.column.charge_method',
            })}
            options={[
              {
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.charge_method_1',
                  onText: true,
                }),
                value: '1',
              },
              {
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.charge_method_2',
                  onText: true,
                }),
                value: '2',
              },
            ]}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            width="150px"
            name="unit_price"
            label={formatMessage({
              id: 'page.cargoManagement.column.unit_price',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="150px"
            name="product_value"
            label={formatMessage({
              id: 'page.cargoManagement.column.product_value',
            })}
          />
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="210px"
            name="insurance_fee"
            label={formatMessage({
              id: 'page.cargoManagement.column.insurance_fee',
            })}
            fieldProps={{
              addonAfter: (
                <Button type="link" onClick={() => handleCalc('insurance_fee')}>
                  {formatMessage({
                    id: 'page.cargoManagement.button.calc',
                  })}
                </Button>
              ),
            }}
          />
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="150px"
            name="check_fee"
            label={formatMessage({
              id: 'page.cargoManagement.column.check_fee',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            width="150px"
            name="pack_method"
            label={formatMessage({
              id: 'page.cargoManagement.column.pack_method',
            })}
          />
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="150px"
            name="pack_fee"
            label={formatMessage({
              id: 'page.cargoManagement.column.pack_fee',
            })}
          />
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="150px"
            name="advance_fee"
            label={formatMessage({
              id: 'page.cargoManagement.column.advance_fee',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="300px"
            name="amount"
            label={formatMessage({
              id: 'page.cargoManagement.column.amount',
            })}
            fieldProps={{
              addonAfter: (
                <Button type="link" onClick={() => handleCalc('amount')}>
                  {formatMessage({
                    id: 'page.cargoManagement.button.calc',
                  })}
                </Button>
              ),
            }}
          />
          <ProFormSelect
            rules={[
              {
                //required: true,
              },
            ]}
            width="150px"
            name="payment_method"
            label={formatMessage({
              id: 'page.cargoManagement.column.payment_method',
            })}
            params={{}}
            valueType="select"
            options={[
              {
                value: '1',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.payment_method_1',
                  onText: true,
                }),
              },
              {
                value: '2',
                label: getDoubleMessage({
                  id: 'page.cargoManagement.options.payment_method_2',
                  onText: true,
                }),
              },
            ]}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            rules={[
              {
                //required: true,
              },
            ]}
            width="300px"
            name="total_payment"
            label={formatMessage({
              id: 'page.cargoManagement.column.total_payment',
            })}
            fieldProps={{
              addonAfter: (
                <Button type="link" onClick={() => handleCalc('total_payment')}>
                  {formatMessage({
                    id: 'page.cargoManagement.button.calc',
                  })}
                </Button>
              ),
            }}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormTextArea
            width="550px"
            label={formatMessage({ id: 'page.cargoManagement.column.desc' })}
            name="desc"
          />
        </ProForm.Group>
      </ModalForm>
    </div>
  );
});

export default CargoForm;
