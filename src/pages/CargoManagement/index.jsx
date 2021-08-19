import { Button, message, Modal, Tree, Form } from 'antd';
import React, { useState, useRef } from 'react';
import { connect, useIntl, Dispatch } from "umi";
import ProTable from '@ant-design/pro-table';
import { ModalForm, ProFormText, ProFormSelect, } from '@ant-design/pro-form';
import AuthTree from '@/components/AuthTree'
import { dateFormat } from '@/utils/utils'
import { fetchRoleList, addRole, deleteRole } from './service';
import { COLUMNS_KEYS, SEARCH_KEYS, SEARCH_CONFIG } from './config';
import AddTable from './components/AddTable'


const TableList = (props) => {
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const actionRef = useRef();
  const formRef = useRef();
  const tableRef = useRef();
  const [currentRow, setCurrentRow] = useState();
  // 操作配置
  const OPERATE_CONFIG = {
    'page.cargoManagement.operate.add': { // 新增
      func: () => {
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
        setExport()
      }
    },
    'page.cargoManagement.operate.supplementCostPrice': { // 补充成本价
      func: () => {
        setSupplementCostPrice()
      }
    },
    'page.cargoManagement.operate.supplementSellingPrice': { // 补充卖价
      func: () => {
        setSupplementSellingPrice()
      }
    }
  }
  const setExWarehouse = () => {}
  const setReceiving = () => {}
  const setExport = () => {}
  const setSupplementCostPrice = () => {}
  const setSupplementSellingPrice = () => {}
  const handleAdd = async (fields, record) => {
    try {
      await addRole({ ...fields, id: record?.id });
      const tip = record ? formatMessage({id: 'page.common.operate.editSuccess'}) : formatMessage({id: 'page.common.operate.addSuccess'})
      message.success(tip);
      return true;
    } catch (error) {
      return false;
    }
  };
  const handleDelete = (record) => {
    Modal.confirm({
      title: formatMessage({id: 'page.common.confirm.delete'}),
      onOk: async () => {
        await deleteRole({
          id: record.id,
        });
        message.success(formatMessage({id: 'page.common.operate.deleteSuccess'}));
        actionRef.current?.reload();
        formRef.current?.resetFields()
      }
    })
  }
  const columns = [
    {
      dataIndex: 'index',
      valueType: 'indexBorder',
      width: 48,
      fixed: 'left',
    },
    ...COLUMNS_KEYS.map(key => {
      const ohter = SEARCH_CONFIG()[key] || {}
      return {
        title: formatMessage({id: `page.cargoManagement.column.${key}`}),
        dataIndex: key,
        hideInSearch: true,
        ...ohter
      }
    }),
    {
      title: formatMessage({id: 'page.common.column.operate'}),
      valueType: 'option',
      fixed: 'right',
      width: 100,
      render: (text, record, _, action) => [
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
        request={(params, sorter, filter) => fetchRoleList({ ...params, sorter, filter })}
        columns={columns}
      />
      {
        showEditModal &&
        <ModalForm
          title={currentRow ? formatMessage({id: 'page.common.column.operate.edit'}) : formatMessage({id: 'page.cargoManagement.operate.add'})}
          width="1200px"
          layout="horizontal"
          labelWidth="auto"
          visible={showEditModal}
          onVisibleChange={setShowEditModal}
          destroyOnClose
          formRef={formRef}
          onFinish={async (value) => {
            console.log(tableRef.current)
            // const success = await handleAdd(value, currentRow);
            // if (success) {
            //   setShowEditModal(false);
            //   actionRef.current?.reload();
            //   formRef.current?.resetFields()
            // }
          }}
          initialValues={{
            name: currentRow?.name,
            description: currentRow?.description,
            ids: currentRow?.permission_ids,
          }}
        >
          <AddTable ref={tableRef}></AddTable>
        </ModalForm>
      }

    </div>
  );
};

export default TableList;
