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
import CargoForm from './components/CargoForm'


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
        (
          currentRow ? <CargoForm
            currentRow={currentRow}
            showEditModal={showEditModal}
            setShowEditModal={() => setShowEditModal(false)}
            editTableList={(val) => handleEdit(val, currentRow)}
            reload={() => actionRef.current?.reload()}/> :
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
                obj[key] = currentRow?.[key]
                return obj
              }, {})
            }}
          >
            <AddTable ref={addTableRef}></AddTable>
          </ModalForm>
        )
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
