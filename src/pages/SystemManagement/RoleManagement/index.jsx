import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal, Tree, Form } from 'antd';
import React, { useState, useRef } from 'react';
import { connect, useIntl, Dispatch } from "umi";
import ProTable from '@ant-design/pro-table';
import { ModalForm, ProFormText, ProFormSelect, } from '@ant-design/pro-form';
import AuthTree from '@/components/AuthTree'
import { dateFormat } from '@/utils/utils'
import { fetchRoleList, addRole, deleteRole } from './service';



const TableList = (props) => {
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const actionRef = useRef();
  const formRef = useRef();
  const [currentRow, setCurrentRow] = useState();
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
    },
    {
      title: formatMessage({id: 'page.roleManagement.column.name'}),
      dataIndex: 'name',
      hideInSearch: true,
    },
    {
      title: formatMessage({id: 'page.roleManagement.column.description'}),
      dataIndex: 'description',
      hideInSearch: true,
    },
    {
      title: formatMessage({id: 'page.common.column.createTime'}),
      key: 'create_time',
      dataIndex: 'create_time',
      hideInSearch: true,
      render: (val) => dateFormat(val * 1000)
    },
    {
      title: formatMessage({id: 'page.common.column.operate'}),
      valueType: 'option',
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
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              setShowEditModal(true);
              setCurrentRow(undefined)
            }}
          >
            <PlusOutlined /> {formatMessage({id: 'page.common.column.operate.add'})}
          </Button>,
        ]}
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
