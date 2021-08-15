import { PlusOutlined } from "@ant-design/icons";
import { Button, message, Modal } from "antd";
import React, { useState, useRef } from "react";
import { connect, useIntl, Dispatch } from "umi";
import ProTable from "@ant-design/pro-table";
import { ModalForm, ProFormText, ProFormSelect, ProFormTextArea, ProFormRadio } from "@ant-design/pro-form";
import { dateFormat } from "@/utils/utils";
import { fetchCustomerList } from "./service";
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
  const handleDelete = record => {
    Modal.confirm({
      title: formatMessage({id: 'page.common.confirm.delete'}),
      onOk: async () => {
        await deleteUser({
          id: record.id,
        });
        message.success(formatMessage({id: 'page.common.operate.deleteSuccess'}));
        actionRef.current?.reload();
        formRef.current?.resetFields();
      },
    });
  };
  const columns = [
    {
      dataIndex: "index",
      valueType: "indexBorder",
      width: 48,
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.userType" }),
      dataIndex: "agent",
      order: -1,
      valueEnum: {
        1: {
          text: formatMessage({
            id: "page.customerManagement.enum.userType.daili",
          }),
        },
        0: {
          text: formatMessage({
            id: "page.customerManagement.enum.userType.kehu",
          }),
        },
      },
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.userName" }),
      dataIndex: "name",
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.userSex" }),
      dataIndex: "sex",
      valueEnum: {
        1: {
          text: formatMessage({
            id: "page.customerManagement.enum.userSex.nan",
          }),
        },
        0: {
          text: formatMessage({
            id: "page.customerManagement.enum.userSex.nv",
          }),
        },
      },
    },
    {
      title: formatMessage({
        id: "page.customerManagement.column.shippingMark",
      }),
      dataIndex: "maitou",
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.phone" }),
      dataIndex: "phone",
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.address" }),
      dataIndex: "address",
      hideInSearch: true,
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.remark" }),
      dataIndex: "desc",
      hideInSearch: true,
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.status" }),
      dataIndex: "status",
      valueEnum: {
        1: {
          text: formatMessage({
            id: "page.customerManagement.enum.status.open",
          }),
        },
        0: {
          text: formatMessage({
            id: "page.customerManagement.enum.status.close",
          }),
        },
      },
    },
    {
      title: formatMessage({
        id: "page.customerManagement.column.operate.createTime",
      }),
      dataIndex: "create_time",
      valueType: "date",
      hideInSearch: true,
    },
    {
      title: formatMessage({
        id: "page.customerManagement.column.operate.createTime",
      }),
      dataIndex: "create_time",
      valueType: "dateRange",
      hideInTable: true,
      order: 100,
      search: {
        transform: value => ({
          startTime: value[0],
          endTime: value[1],
        }),
      },
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.operate" }),
      valueType: "option",
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            setCurrentRow(record);
            setShowEditModal(true);
          }}
        >
          {formatMessage({ id: "page.customerManagement.column.operate.edit" })}
        </a>,
        <a key="delete" onClick={() => handleDelete(record)}>
          {formatMessage({
            id: "page.customerManagement.column.operate.delete",
          })}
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
              setCurrentRow(undefined);
            }}
          >
            <PlusOutlined />{" "}
            {formatMessage({
              id: "page.customerManagement.column.operate.add",
            })}
          </Button>,
          <Button type="primary" key="primary">
            {formatMessage({ id: "page.customerManagement.enum.status.open" })}
          </Button>,
          <Button type="primary" key="primary">
            {formatMessage({ id: "page.customerManagement.enum.status.close" })}
          </Button>,
          <Button type="primary" key="primary">
            {formatMessage({
              id: "page.customerManagement.column.operate.delete",
            })}
          </Button>,
          <Button type="primary" key="primary">
            {formatMessage({
              id: "page.customerManagement.column.operate.export",
            })}
          </Button>,
        ]}
        request={(params, sorter, filter) =>
          fetchCustomerList({ ...params, sorter, filter }).then(({ data }) => ({
            total: data.total,
            data: data.data
          }))
        }
        columns={columns}
      />
      {showEditModal && (
        <ModalForm
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 20 }}
          title={currentRow ? formatMessage(({id: 'page.common.column.operate.edit'})) : formatMessage(({id: 'page.common.column.operate.add'}))}
          width="600px"
          layout="horizontal"
          labelWidth="auto"
          visible={showEditModal}
          onVisibleChange={setShowEditModal}
          formRef={formRef}
          onFinish={async value => {
            const success = await handleAdd(value, currentRow);
            if (success) {
              setShowEditModal(false);
              actionRef.current?.reload();
              formRef.current?.resetFields();
            }
          }}
          initialValues={{
            user_name: currentRow?.user_name,
            mobile: currentRow?.mobile,
            password: currentRow?.password,
            role_ids: currentRow?.role?.map(item => item.id),
            status: currentRow?.status || 1,
          }}
        >
          <ProFormRadio.Group
              name="user_type"
              label={formatMessage({id: 'page.customerManagement.column.userType'})}
              options={[
                  { label: formatMessage({id: 'page.customerManagement.enum.userType.daili'}), value: 1 },
                  { label: formatMessage({id: 'page.customerManagement.enum.userType.kehu'}), value: 0 }
              ]}
              rules={[{ required: true, }]}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            name="user_name"
            label={formatMessage({id: 'page.customerManagement.column.userName'})}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            name="user_name"
            label={formatMessage({id: 'page.customerManagement.column.shippingMark'})}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
              { pattern: /^1[0-9]{10}/ },
            ]}
            name="mobile"
            label={formatMessage({id: 'page.customerManagement.column.phone'})}
          />
          <ProFormText
            rules={[
              {
                required: true,
              }
            ]}
            name="address"
            label={formatMessage({id: 'page.customerManagement.column.address'})}
          />

          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            name="sex"
            label={formatMessage({id: 'page.customerManagement.column.userSex'})}
            valueEnum={{
              1: {
                text: formatMessage({
                  id: "page.customerManagement.enum.userSex.nan",
                }),
              },
              0: {
                text: formatMessage({
                  id: "page.customerManagement.enum.userSex.nv",
                }),
              },
            }}
          />
          <ProFormTextArea
            name="remard"
            label={formatMessage({id: 'page.customerManagement.column.remark'})}

          />
        </ModalForm>
      )}
    </div>
  );
};

export default TableList;
