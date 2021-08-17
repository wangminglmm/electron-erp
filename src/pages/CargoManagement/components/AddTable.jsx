import { Button, message, Modal, Tree, Form, Divider, Input } from 'antd';
import React, { useState, useRef } from 'react';
import { connect, useIntl, Dispatch } from "umi";
import ProTable from '@ant-design/pro-table';
import { ModalForm, ProFormText, ProFormSelect, } from '@ant-design/pro-form';
import { COLUMNS_KEYS, SEARCH_KEYS } from '../config';
import { PlusOutlined } from '@ant-design/icons';
import { getCustomerList, fetchRoleList, addRole, deleteRole } from '../service';
import { useHistory } from 'umi';

const TableList = (props) => {
  const [form] = Form.useForm();
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectCustomer, setSelectCustomer] = useState();
  const actionRef = useRef();
  const formRef = useRef();
  const history = useHistory();
  const OPERATE_CONFIG = {
    'page.cargoManagement.operate.addGoods': {
      func: () => {}
    },
    'page.cargoManagement.operate.import': {
      func: () => {}
    },
    'page.cargoManagement.operate.download': {
      func: () => {}
    }
  }
  const handleDelete = () => {}
  // 获取客户列表
  const requestCustomerList = async () => {
    const data = await getCustomerList()
    return data.data.data.map(item => {
      return { ...item, label: item.name, value: item.id}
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
      return {
        title: formatMessage({id: `page.cargoManagement.column.${key}`}),
        dataIndex: key,
        hideInSearch: true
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
      <div style={{marginBottom: '12px'}}>
        <span style={{color: 'red'}}>*</span>
        {formatMessage({id: 'page.cargoManagement.form.required'})}
      </div>
      <Form form={form} layout="inline" name="dynamic_rule">
        <Form.Item name="username"
        label={formatMessage({id: 'page.cargoManagement.form.customer'})}
        rules={[{ required: true}]}>
          <ProFormSelect
            name="customer"
            label=""
            params={{}}
            valueType="select"
            request={requestCustomerList}
            fieldProps={{onChange:(val, obj) => {
              setSelectCustomer(obj)
            }}}
            placeholder={formatMessage({id: 'page.cargoManagement.form.placeholder.customer'})}
          />
        </Form.Item>
        <Form.Item>
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              history.push('/customer-management')
            }}
          >
            <PlusOutlined />
          </Button>
        </Form.Item>
        <Form.Item>
          <span style={{marginRight: '20px'}}>
            {formatMessage({id: 'page.cargoManagement.form.customerType'})}:
            {selectCustomer?.agent === 0 ?
            formatMessage({
              id: "page.customerManagement.enum.userType.kehu",
            }): formatMessage({
              id: "page.customerManagement.enum.userType.daili",
            })}
          </span>
          <span style={{marginRight: '12px'}}>
            {formatMessage({id: 'page.cargoManagement.form.shippingMark'})}:
            {selectCustomer?.mark}
          </span>
          <span>
            {formatMessage({id: 'page.cargoManagement.form.phone'})}:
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
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 20 }}
          title={currentRow ? formatMessage({id: 'page.common.column.operate.edit'}) : formatMessage({id: 'page.common.column.operate.add'})}
          width="600px"
          layout="horizontal"
          labelWidth="auto"
          visible={showEditModal}
          onVisibleChange={setShowEditModal}
          destroyOnClose
          formRef={formRef}
          onFinish={async (value) => {
          const success = await handleAdd(value, currentRow);
          if (success) {
            setShowEditModal(false);
            actionRef.current?.reload();
            formRef.current?.resetFields()
          }
        }}
          initialValues={{
          name: currentRow?.name,
          description: currentRow?.description,
          ids: currentRow?.permission_ids,
        }}
        >
          <ProFormText
            rules={[
            {
              required: true,
            },
          ]}
            name="name"
            label={formatMessage({id: 'page.roleManagement.column.name'})}
          />
          <ProFormText
            rules={[
            {
              required: true,
            },
          ]}
            name="description"
            label={formatMessage({id: 'page.roleManagement.column.description'})}
          />
          <Form.Item label={formatMessage({id: 'page.backstageAdministrator.field.setPassword'})} name="ids">
            <AuthTree />
          </Form.Item>
        </ModalForm>
      }

    </div>
  );
};

export default TableList;
