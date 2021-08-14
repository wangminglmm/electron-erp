import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import React, { useState, useRef } from 'react';
import { connect, useIntl, Dispatch } from "umi";
import ProTable from '@ant-design/pro-table';
import { ModalForm, ProFormText, ProFormSelect } from '@ant-design/pro-form';
import { dateFormat } from '@/utils/utils'
import { addUser, fetchUserList, deleteUser } from './service';
import { fetchRoleList } from '../RoleManagement/service';



const TableList = () => {
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const [updateModalVisible, handleUpdateModalVisible] = useState(false);
  const actionRef = useRef();
  const [currentRow, setCurrentRow] = useState();
  const formRef = useRef();
  const handleAdd = async (fields, record) => {
    try {
      await addUser({ ...fields, id: record?.id });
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
        await deleteUser({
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
      title: formatMessage({id: 'page.backstageAdministrator.column.userId'}),
      dataIndex: 'id',
      hideInSearch: true,
    },
    {
      title: formatMessage({id: 'page.backstageAdministrator.column.userName'}),
      dataIndex: 'user_name',
    },
    {
      title: formatMessage({id: 'page.backstageAdministrator.column.mobile'}),
      dataIndex: 'mobile',
    },
    {
      title: formatMessage({id: 'page.backstageAdministrator.column.role'}),
      dataIndex: 'role',
      hideInSearch: true,
      render: (value) => value?.map((item) => item.name)?.join()
    },
    {
      title: formatMessage({id: 'page.common.column.status'}),
      dataIndex: 'status',
      valueEnum: {
        1: {
          text: formatMessage({id: 'page.common.enum.status.open'}),
        },
        0: {
          text: formatMessage({id: 'page.common.enum.status.close'}),
        },
      },
    },
    {
      title: formatMessage({id: 'page.common.column.createTime'}),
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
            setShowEditModal(true)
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
            <PlusOutlined /> {formatMessage({id: 'page.backstageAdministrator.operate.addAdmin'})}
          </Button>,
        ]}
        request={(params, sorter, filter) => fetchUserList({ ...params, sorter, filter })}
        columns={columns}
      />
      {
        showEditModal &&
        <ModalForm
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 20 }}
          title={currentRow ? formatMessage(({id: 'page.backstageAdministrator.operate.editAdmin'})) : formatMessage({id: 'page.backstageAdministrator.operate.addAdmin'})}
          width="600px"
          layout="horizontal"
          labelWidth="auto"
          visible={showEditModal}
          onVisibleChange={setShowEditModal}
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
          user_name: currentRow?.user_name,
          mobile: currentRow?.mobile,
          password: currentRow?.password,
          role_ids: currentRow?.role?.map((item) => item.id),
          status: currentRow?.status || 1,
        }}
        >

          <ProFormText
            rules={[
            {
              required: true,
            },
          ]}
            name="user_name"
            label={formatMessage({id: 'page.backstageAdministrator.column.userName'})}
          />
          <ProFormText
            rules={[
            {
              required: true,
            },
            { pattern: /^1[0-9]{10}/ }
          ]}
            name="mobile"
            label={formatMessage({id: 'page.backstageAdministrator.column.mobile'})}
          />
          {
            !currentRow?.id &&
            <ProFormText.Password
              rules={[
            {
              required: true,
            },
          ]}
              name="password"
              label={formatMessage({id: 'page.backstageAdministrator.field.setPassword'})}
            />
          }

          <ProFormSelect
            rules={[
            {
              required: true,
            },
          ]}
            name="role_ids"
            label={formatMessage({id: 'page.backstageAdministrator.column.role'})}
            mode="multiple"
            request={async () => {
            const res = await fetchRoleList()
            return res.data?.map((item) => ({ label: item.name, value: item.id }))
          }}
          />
          <ProFormSelect
            rules={[
            {
              required: true,
            },
          ]}
            name="status"
            label={formatMessage({id: 'page.common.column.status'})}
            valueType="select"
            options={[
            {
              label: formatMessage({id: 'page.common.enum.status.close'}),
              value: 0,
            },
            {
              label: formatMessage({id: 'page.common.enum.status.open'}),
              value: 1,
            },
          ]}
          />
        </ModalForm>
      }

    </div>
  );
};

export default TableList;
