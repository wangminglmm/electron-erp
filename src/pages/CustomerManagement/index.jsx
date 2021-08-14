import { PlusOutlined } from "@ant-design/icons";
import { Button, message, Modal } from "antd";
import React, { useState, useRef } from "react";
import { connect, useIntl, Dispatch } from "umi";
import ProTable from "@ant-design/pro-table";
import { ModalForm, ProFormText, ProFormSelect, ProFormTextArea } from "@ant-design/pro-form";
import { dateFormat } from "@/utils/utils";
import { addUser, fetchUserList, deleteUser } from "./service";

const handleAdd = async (fields, record) => {
  try {
    await addUser({ ...fields, id: record?.id });
    message.success(`${record ? "编辑" : "新增"}成功`);
    return true;
  } catch (error) {
    return false;
  }
};

const TableList = () => {
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const [updateModalVisible, handleUpdateModalVisible] = useState(false);
  const actionRef = useRef();
  const [currentRow, setCurrentRow] = useState();
  const formRef = useRef();
  const handleDelete = record => {
    Modal.confirm({
      title: "你确定要删除吗？",
      onOk: async () => {
        await deleteUser({
          id: record.id,
        });
        message.success("删除成功");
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
      dataIndex: "id",
      order: -1,
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.userName" }),
      dataIndex: "user_name",
    },
    {
      title: formatMessage({ id: "page.customerManagement.column.userSex" }),
      dataIndex: "sex",
      hideInSearch: true,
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
      dataIndex: "shippingMark",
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
      dataIndex: "remark",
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
          fetchUserList({ ...params, sorter, filter })
        }
        columns={columns}
      />
      {showEditModal && (
        <ModalForm
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 20 }}
          title={currentRow ? "编辑客户" : "新增客户"}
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
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            name="user_name"
            label="用户名称"
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            name="user_name"
            label="用户唛头"
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
              { pattern: /^1[0-9]{10}/, message: "请输入正确的手机号" },
            ]}
            name="mobile"
            label="手机号码"
          />
          <ProFormText
            rules={[
              {
                required: true,
              }
            ]}
            name="address"
            label="用户地址"
          />

          <ProFormSelect
            rules={[
              {
                required: true,
              },
            ]}
            name="sex"
            label="用户性别"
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
            label="备注"

          />
        </ModalForm>
      )}
    </div>
  );
};

export default TableList;
