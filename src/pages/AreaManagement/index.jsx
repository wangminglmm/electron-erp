import { PlusOutlined } from "@ant-design/icons";
import { Button, message, Modal } from "antd";
import React, { useState, useRef } from "react";
import { useIntl } from "umi";
import ProTable from "@ant-design/pro-table";
import { ModalForm, ProFormText, ProFormRadio } from "@ant-design/pro-form";
import { dateFormat } from "@/utils/utils";
import { fetchAreaList, editArea, deleteArea } from "./service";
const TableList = () => {
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const actionRef = useRef();
  const [currentRow, setCurrentRow] = useState();
  const formRef = useRef();
  const handleAdd = async (fields, record) => {
    try {
      await editArea({ ...fields, id: record?.id });
      const tip = record ? formatMessage({id: 'page.common.operate.editSuccess'}) : formatMessage({id: 'page.common.operate.addSuccess'})
      message.success(tip);
      return true;
    } catch (error) {
      console.error(error)
      return false;
    }
  };
  const handleDelete = record => {
    Modal.confirm({
      title: formatMessage({id: 'page.common.confirm.delete'}),
      onOk: async () => {
        await deleteArea({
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
      title: formatMessage({ id: "page.areaManagement.column.area" }),
      dataIndex: "area",
    },
    {
      title: formatMessage({ id: "page.areaManagement.column.areaType" }),
      dataIndex: "type",
      order: -1,
      valueEnum: {
        1: {
          text: formatMessage({
            id: "page.areaManagement.enum.areaType.departure",
          }),
        },
        2: {
          text: formatMessage({
            id: "page.areaManagement.enum.areaType.destination",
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
      title: formatMessage({ id: "page.common.column.operate" }),
      valueType: "option",
      render: (text, record, _, action) => [
        <a
          key="editable"
          onClick={() => {
            setCurrentRow(record);
            setShowEditModal(true);
          }}
        >
          {formatMessage({ id: "page.common.column.operate.edit" })}
        </a>,
        <a key="delete" onClick={() => handleDelete(record)}>
          {formatMessage({
            id: "page.common.column.operate.delete",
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
              id: "page.common.column.operate.add",
            })}
          </Button>
        ]}
        request={(params, sorter, filter) =>
          fetchAreaList({ ...params, sorter, filter }).then(({ data }) => ({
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
            ...currentRow
          }}
        >
          <ProFormRadio.Group
              name="type"
              label={formatMessage({id: 'page.areaManagement.column.areaType'})}
              options={[
                  { label: formatMessage({id: 'page.areaManagement.enum.areaType.departure'}), value: 1 },
                  { label: formatMessage({id: 'page.areaManagement.enum.areaType.destination'}), value: 2 }
              ]}
              rules={[{ required: true, }]}
          />
          <ProFormText
            rules={[
              {
                required: true,
              },
            ]}
            name="area"
            label={formatMessage({id: 'page.areaManagement.column.area'})}
          />
        </ModalForm>
      )}
    </div>
  );
};

export default TableList;
