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
import { PlusOutlined } from '@ant-design/icons';
import { getCustomerList, getDownloadUrl, importExcel } from '../service';
import settings from '@/config/settings';
import { useHistory } from 'umi';
import moment from 'moment';

const AddTable = forwardRef((props, ref) => {
  const [form] = Form.useForm();
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRow, setCurrentRow] = useState();
  const [selectCustomer, setSelectCustomer] = useState();
  const [tableData, setTableData] = useState([]);
  const actionRef = useRef();
  const formRef = useRef();
  const history = useHistory();
  useImperativeHandle(ref, () => ({
    client_id: selectCustomer?.id,
    list: tableData,
  }));
  const OPERATE_CONFIG = {
    'page.cargoManagement.operate.addGoods': {
      func: () => {
        setCurrentRow(false);
        setShowEditModal(true);
      },
    },
    'page.cargoManagement.operate.import': {
      func: () => {},
    },
    'page.cargoManagement.operate.download': {
      func: () => {
        window.open(settings.downloadUrl);
      },
    },
  };
  const uploadProps = {
    action: settings.apiDomain + API_HOST + '/oredrs/import',
    showUploadList: false,
    customRequest: async data => {
      const formData = new FormData();
      formData.append('excel', data.file);
      const { data: list } = await importExcel(formData);
      console.log(list);
      setTableData([...tableData, ...list]);
      actionRef.current?.reload();
    },
  };
  // 获取客户列表
  const requestCustomerList = async () => {
    const data = await getCustomerList();
    return data.data.data.map(item => {
      return { ...item, label: item.name, value: item.id };
    });
  };
  // 编辑列表
  const editTableList = value => {
    if (currentRow) {
      const index = tableData.findIndex(v => v.id === currentRow.id);
      let newTableData = JSON.parse(JSON.stringify(tableData));
      newTableData.splice(index, 1, { ...currentRow, ...value });
      setTableData(newTableData);
      message.success(formatMessage({ id: 'page.common.operate.editSuccess' }));
    } else {
      setTableData([
        ...tableData,
        {
          ...value,
          id: moment().format(),
        },
      ]);
      message.success(formatMessage({ id: 'page.common.operate.addSuccess' }));
    }
  };
  // 删除
  const deleteTableList = value => {
    Modal.confirm({
      title: formatMessage({ id: 'page.common.confirm.delete' }),
      onOk: async () => {
        const index = tableData.findIndex(v => v.id === value.id);
        let newTableData = JSON.parse(JSON.stringify(tableData));
        newTableData.splice(index, 1);
        setTableData(newTableData);
        message.success(
          formatMessage({ id: 'page.common.operate.deleteSuccess' }),
        );
        actionRef.current?.reload();
      },
    });
  };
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
    console.log(values);
    if (type == 'amount') {
      // 总费用
      let amount = 0;
      if (charge_method == '2') {
        // 体积
        amount = unit_price * volume;
      } else {
        amount = unit_price * weight;
      }
      formRef.current.setFieldsValue({ amount: amount || 0 });
    } else if (type == 'total_payment') {
      // 总应付款
      let total_payment =
        Number(amount) +
        Number(check_fee) +
        Number(insurance_fee) +
        Number(advance_fee) +
        Number(pack_fee);

      formRef.current.setFieldsValue({ total_payment: total_payment || 0 });
    } else if (type == 'insurance_fee') {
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
      formRef.current.setFieldsValue({ insurance_fee: insurance_fee || 0 });
    }
  };
  const columns = [
    {
      dataIndex: 'index',
      valueType: 'indexBorder',
      width: 48,
      fixed: 'left',
    },
    ...COLUMNS_KEYS.slice(4, COLUMNS_KEYS.length - 1).map(key => {
      const ohter = SEARCH_CONFIG()[key] || {};
      return {
        title: formatMessage({ id: `page.cargoManagement.column.${key}` }),
        dataIndex: key,
        ...ohter,
        hideInSearch: true,
      };
    }),
    {
      title: formatMessage({ id: 'page.common.column.operate' }),
      valueType: 'option',
      fixed: 'right',
      width: 100,
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            setCurrentRow(record);
            setTimeout(() => {
              setShowEditModal(true);
            });
          }}
        >
          {formatMessage({ id: 'page.common.column.operate.edit' })}
        </a>,
        <a
          key="delete"
          onClick={() => {
            deleteTableList(record);
          }}
        >
          {formatMessage({ id: 'page.common.column.operate.delete' })}
        </a>,
      ],
    },
  ];
  return (
    <div>
      <div style={{ marginBottom: '12px' }}>
        <span style={{ color: 'red' }}>*</span>
        {formatMessage({ id: 'page.cargoManagement.form.required' })}
      </div>
      <Form form={form} layout="inline" name="dynamic_rule">
        <Form.Item
          name="username"
          label={formatMessage({
            id: 'page.cargoManagement.column.client.name',
          })}
          rules={[{ required: true }]}
        >
          <ProFormSelect
            name="name"
            label=""
            params={{}}
            valueType="select"
            request={requestCustomerList}
            fieldProps={{
              onChange: (val, obj) => {
                setSelectCustomer(obj);
              },
            }}
          />
        </Form.Item>
        <Form.Item>
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              history.push('/customer-management');
            }}
          >
            <PlusOutlined />
          </Button>
        </Form.Item>
        <Form.Item>
          <span style={{ marginRight: '20px' }}>
            {formatMessage({ id: 'page.cargoManagement.column.client.agent' })}:
            {selectCustomer?.agent !== undefined
              ? formatMessage({
                  id: `page.cargoManagement.options.agent_${selectCustomer?.agent}`,
                })
              : ''}
          </span>
          <span style={{ marginRight: '12px' }}>
            {formatMessage({ id: 'page.cargoManagement.column.client.mark' })}:
            {selectCustomer?.mark}
          </span>

          <span>
            {formatMessage({ id: 'page.cargoManagement.column.client.phone' })}:
            {selectCustomer?.phone}
          </span>
        </Form.Item>
      </Form>

      <Divider />
      <ProTable
        actionRef={actionRef}
        rowKey="key"
        search={false}
        scroll={{ x: 2300 }}
        toolBarRender={() => {
          return Object.keys(OPERATE_CONFIG).map(key => {
            return key.includes('import') ? (
              <Upload {...uploadProps}>
                <Button type="primary" key="primary">
                  {formatMessage({ id: key })}
                </Button>
              </Upload>
            ) : (
              <Button
                type="primary"
                key="primary"
                onClick={() => OPERATE_CONFIG[key].func()}
              >
                {formatMessage({ id: key })}
              </Button>
            );
          });
        }}
        request={async () => {
          console.log(tableData);
          return {
            data: tableData,
            success: true,
            total: tableData.length,
          };
        }}
        columns={columns}
      />
      {showEditModal && (
        <ModalForm
          title={
            currentRow
              ? formatMessage({ id: 'page.common.column.operate.edit' })
              : formatMessage({ id: 'page.common.column.operate.add' })
          }
          width="800px"
          layout="horizontal"
          labelWidth="82px"
          visible={showEditModal}
          onVisibleChange={setShowEditModal}
          destroyOnClose
          formRef={formRef}
          onFinish={async value => {
            editTableList(value);
            setShowEditModal(false);
            actionRef.current?.reload();
            formRef.current?.resetFields();
          }}
          initialValues={{
            ...currentRow,
          }}
        >
          <ProForm.Group>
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
                  label: formatMessage({
                    id: 'page.cargoManagement.options.transport_1',
                  }),
                },
                {
                  value: '2',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.transport_2',
                  }),
                },
                {
                  value: '3',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.transport_3',
                  }),
                },
                {
                  value: '4',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.transport_4',
                  }),
                },
                {
                  value: '5',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.transport_5',
                  }),
                },
                {
                  value: '6',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.transport_6',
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
              request={requestAreaList}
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
              request={requestAreaList}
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
                  label: formatMessage({
                    id: 'page.cargoManagement.options.delivery_method_1',
                  }),
                },
                {
                  value: '2',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.delivery_method_2',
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
                  label: formatMessage({
                    id: 'page.cargoManagement.options.category_1',
                  }),
                },
                {
                  value: '2',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.category_2',
                  }),
                },
                {
                  value: '3',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.category_3',
                  }),
                },
                {
                  value: '4',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.category_4',
                  }),
                },
                {
                  value: '5',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.category_5',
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
              width="150px"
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
              width="150px"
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
              width="150px"
              name="density"
              label={formatMessage({
                id: 'page.cargoManagement.column.density',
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
              name="charge_method"
              label={formatMessage({
                id: 'page.cargoManagement.column.charge_method',
              })}
              options={[
                {
                  label: formatMessage({
                    id: 'page.cargoManagement.options.charge_method_1',
                  }),
                  value: '1',
                },
                {
                  label: formatMessage({
                    id: 'page.cargoManagement.options.charge_method_2',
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
              width="150px"
              name="insurance_fee"
              label={formatMessage({
                id: 'page.cargoManagement.column.insurance_fee',
              })}
              fieldProps={{
                addonAfter: (
                  <Button
                    type="link"
                    onClick={() => handleCalc('insurance_fee')}
                  >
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
                  label: formatMessage({
                    id: 'page.cargoManagement.options.payment_method_1',
                  }),
                },
                {
                  value: '2',
                  label: formatMessage({
                    id: 'page.cargoManagement.options.payment_method_2',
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
                  <Button
                    type="link"
                    onClick={() => handleCalc('total_payment')}
                  >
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
      )}
    </div>
  );
});

export default AddTable;
