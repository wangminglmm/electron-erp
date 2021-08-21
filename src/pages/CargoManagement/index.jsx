import { Button, message, Modal, Tree, Form, Checkbox } from 'antd';
import React, { useState, useRef } from 'react';
import { connect, useIntl, Dispatch } from "umi";
import ProTable from '@ant-design/pro-table';
import ProForm, {
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormDatePicker,
  ProFormTextArea,
  ProFormRadio
} from '@ant-design/pro-form';
import AuthTree from '@/components/AuthTree'
import { dateFormat } from '@/utils/utils'
import { fetchCargoList, addData, editData, deleteData, exportData } from './service';
import { COLUMNS_KEYS, SEARCH_KEYS, SEARCH_CONFIG, requestAreaList } from './config';
import AddTable from './components/AddTable'


const TableList = (props) => {
  const CheckboxGroup = Checkbox.Group;
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRow, setCurrentRow] = useState();
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkedList, setCheckedList] = useState(false);
  const [tableParams, setTableParams] = useState({});
  const actionRef = useRef();
  const formRef = useRef();
  const addTableRef = useRef();

  // 操作配置
  const OPERATE_CONFIG = {
    'page.cargoManagement.operate.add': { // 新增
      func: () => {
        setCurrentRow(false)
        setShowEditModal(true)
      }
    },
    'page.cargoManagement.operate.exWarehouse': { // 确认出库
      func: () => {
        setExWarehouse()
      }
    },
    'page.cargoManagement.operate.receiving': { // 确认收货
      func: () => {
        setReceiving()
      }
    },
    'page.common.column.operate.export': { // 导出
      func: () => {
        setShowExportModal(true)
      }
    },
    // 'page.cargoManagement.operate.supplementCostPrice': { // 补充成本价
    //   func: () => {
    //     setSupplementCostPrice()
    //   }
    // },
    // 'page.cargoManagement.operate.supplementSellingPrice': { // 补充卖价
    //   func: () => {
    //     setSupplementSellingPrice()
    //   }
    // }
  }
  const setExWarehouse = () => {}
  const setReceiving = () => {}

  const setSupplementCostPrice = () => {}
  const setSupplementSellingPrice = () => {}
  // 新增
  const handleAdd = async (data) => {
    try {
      await addData(data);
      const tip = formatMessage({id: 'page.common.operate.addSuccess'})
      message.success(tip);
      return true;
    } catch (error) {
      return false;
    }
  };
  // 编辑
  const handleEdit = async (data, currentRow) => {
    try {
      await editData({...currentRow, ...data});
      const tip = formatMessage({id: 'page.common.operate.editSuccess'})
      message.success(tip);
      return true;
    } catch (error) {
      return false;
    }
  }
  // 删除
  const handleDelete = (record) => {
    Modal.confirm({
      title: formatMessage({id: 'page.common.confirm.delete'}),
      onOk: async () => {
        await deleteData({
          id: record.id,
        });
        message.success(formatMessage({id: 'page.common.operate.deleteSuccess'}));
        actionRef.current?.reload();
        formRef.current?.resetFields()
      }
    })
  }

  // 导出
  const setExport = async () => {
    const fields = checkedList.reduce((obj, key) => {
      obj[key] = formatMessage({id: `page.cargoManagement.column.${key}`})
      return obj
    }, {})
    let res = await exportData({...tableParams, fields: fields})
    if (res?.data?.link) {
      window.open(res.data.link)
    }
  }
  const columns = [
    {
      dataIndex: 'index',
      valueType: 'indexBorder',
      width: 48,
      fixed: 'left',
    },
    {
      title: formatMessage({id: `page.cargoManagement.column.date`}),
      dataIndex: 'index',
      hideInTable: true,
      valueType: 'dateRange',
      search: {
        transform: (value) => ({
          startTime: value[0],
          endTime: value[1],
        }),
      }
    },
    ...COLUMNS_KEYS.map(key => {
      const ohter = SEARCH_CONFIG()[key] || {}
      return {
        title: formatMessage({id: `page.cargoManagement.column.${key}`}),
        dataIndex: key.split('.'),
        hideInSearch: true,
        ...ohter
      }
    }),
    {
      title: formatMessage({id: 'page.common.column.operate'}),
      valueType: 'option',
      fixed: 'right',
      width: 200,
      render: (text, record, _, action) => [
        <a
          key="completeOrderInfo"
          disabled={record.complete == '1'}
          onClick={() => {
            if (record.complete == '1') {
              return
            }
            setCurrentRow(record)
            setTimeout(() => {
              setShowEditModal(true)
            }, 0);
          }}
        >
          {formatMessage({id: 'page.cargoManagement.operate.completeOrderInfo'})}
        </a>,
        <a
          key="editable"
          onClick={() => {
            setCurrentRow(record)
            setTimeout(() => {
              setShowEditModal(true)
            }, 0);
          }}
        >
          {formatMessage({id: 'page.common.column.operate.edit'})}
        </a>,
        <a key="delete" onClick={() => handleDelete(record)}>
          {formatMessage({id: 'page.common.column.operate.delete'})}
        </a>,
      ],
    },
  ];
  return (
    <div>
      <ProTable
        actionRef={actionRef}
        rowKey="key"
        search={{
          labelWidth: 100,
        }}
        scroll={{ x: 2300 }}
        toolBarRender={() => {
          return Object.keys(OPERATE_CONFIG).map(key => {
            return <Button type="primary" key="primary" onClick={() => OPERATE_CONFIG[key].func()}>
              {formatMessage({ id: key })}
            </Button>
          })
        }}
        request={(params, sorter, filter) =>
          fetchCargoList({ ...params, sorter, filter }).then(({ data }) => {
            setTableParams(params)
            return {
              total: data.total,
              data: data.data
            }
        })}
        columns={columns}
      />
      {
        showEditModal &&
        <ModalForm
          title={currentRow ? formatMessage({id: 'page.common.column.operate.edit'}) : formatMessage({id: 'page.cargoManagement.operate.add'})}
          width={currentRow ? '800px' : "1200px"}
          layout="horizontal"
          visible={showEditModal}
          formRef={formRef}
          modalProps= {{
            onCancel:() => {
              Modal.confirm({
                title: formatMessage({ id: 'page.cargoManagement.confirm.cancel' }),
                onOk: async () => {
                  setShowEditModal(false)
                },
              })
            }
          }}
          onFinish={async value => {
            if (currentRow){
              const success = await handleEdit(value, currentRow);
              if (success) {
                setShowEditModal(false);
                actionRef.current?.reload()
                formRef.current?.resetFields();
              }
            } else {
              const success = await handleAdd(addTableRef.current);
              if (success) {
                setShowEditModal(false);
                actionRef.current?.reload()
              }
            }
          }}
          initialValues={{
            ...COLUMNS_KEYS.slice(4, COLUMNS_KEYS.length - 1).reduce((obj, key) => {
              obj[key] = currentRow?.[key] + ''
              return obj
            }, {})
          }}
        >
          { currentRow ?
            <div>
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
                    }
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
                  name="product_value"
                  label={formatMessage({
                    id: 'page.cargoManagement.column.product_value',
                  })}
                />
                <ProFormText
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                  width="150px"
                  name="insurance_fee"
                  label={formatMessage({
                    id: 'page.cargoManagement.column.insurance_fee',
                  })}
                />
                <ProFormText
                  rules={[
                    {
                      required: true,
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
                      required: true,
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
                      required: true,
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
                      required: true,
                    },
                  ]}
                  width="150px"
                  name="amount"
                  label={formatMessage({
                    id: 'page.cargoManagement.column.amount',
                  })}
                />
                <ProFormSelect
                  rules={[
                    {
                      required: true,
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
                <ProFormText
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                  width="150px"
                  name="total_payment"
                  label={formatMessage({
                    id: 'page.cargoManagement.column.total_payment',
                  })}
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
                <ProFormTextArea
                  width="550px"
                  label={formatMessage({ id: 'page.cargoManagement.column.desc' })}
                  name="desc"
                />
              </ProForm.Group>
            </div>
            : <AddTable ref={addTableRef}></AddTable>}
        </ModalForm>
      }
      {
        showExportModal &&
        <Modal
          title={formatMessage({id: 'page.cargoManagement.title.export'})}
          width='800px'
          layout="horizontal"
          visible={showExportModal}
          formRef={formRef}
          okText={formatMessage({id: 'page.cargoManagement.button.export'})}
          onOk={() => {
            setExport()
            setShowExportModal(false)
          }}
          onCancel={() => {
            setShowExportModal(false)
          }}
          >
          <CheckboxGroup
            options={COLUMNS_KEYS.map(key => {
              return {
                label: formatMessage({id: `page.cargoManagement.column.${key}`}),
                value: key
              }
            })}
            value={checkedList}
            onChange={list => setCheckedList(list)} />
        </Modal>
      }
    </div>
  );
};

export default TableList;
