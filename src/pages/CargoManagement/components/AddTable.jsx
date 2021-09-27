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
import CargoForm from './CargoForm';
import styles from '../style.less';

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
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  useImperativeHandle(ref, () => ({
    client_id: selectCustomer?.id,
    list: tableData,
  }));
  useEffect(() => {
    setSelectCustomer(props?.customerData);
  }, []);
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
      func: async () => {
        const data = await getDownloadUrl();
        const link = data.data.link;
        if (link) {
          window.location.href = link;
        } else {
          window.location.href =
            settings.downloadUrl + '?' + new Date().getTime();
        }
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
      console.log(value);
      setTableData([
        ...tableData,
        {
          ...value,
          id: moment().format(),
        },
      ]);
      message.success(formatMessage({ id: 'page.common.operate.addSuccess' }));
    }
    actionRef.current?.reload();
  };
  // 删除
  const deleteTableList = index => {
    Modal.confirm({
      title: formatMessage({ id: 'page.common.confirm.delete' }),
      onOk: async () => {
        //const index = tableData.findIndex(v => v.id === value.id);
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
  const handleSelectChange = selectedRowKeys => {
    setSelectedRowKeys(selectedRowKeys);
  };
  const columns = [
    {
      dataIndex: 'index',
      valueType: 'indexBorder',
      width: 48,
      fixed: 'left',
    },
    {
      title: formatMessage({ id: 'page.cargoManagement.column.client.name' }),
      dataIndex: 'client_id',
      hideInSearch: true,
      hideInTable: true,
      //ellipsis: true,
    },
    {
      title: formatMessage({ id: 'page.cargoManagement.column.client.name' }),
      dataIndex: 'client_name',
      hideInSearch: true,
      //ellipsis: true,
      width: 80,
    },
    {
      title: formatMessage({
        id: 'page.cargoManagement.column.forward_company',
      }),
      dataIndex: 'forward_company',
      hideInSearch: true,
      //ellipsis: true,
      width: 80,
    },
    ...COLUMNS_KEYS.slice(3, COLUMNS_KEYS.length - 1).map(key => {
      const ohter = SEARCH_CONFIG()[key] || {};
      return {
        title: formatMessage({ id: `page.cargoManagement.column.${key}` }),
        dataIndex: key,
        width: 80,
        //ellipsis: true,
        ...ohter,
        hideInSearch: true,
      };
    }),
    {
      title: formatMessage({ id: 'page.common.column.operate' }),
      valueType: 'option',
      fixed: 'right',
      width: 100,
      render: (text, record, index, action) => [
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
            deleteTableList(index);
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
      <Form
        formRef={formRef}
        layout="inline"
        name="dynamic_rule"
        initialValues={{
          name: props?.customerData?.name,
        }}
      >
        <Form.Item
          name="username"
          label={formatMessage({
            id: 'page.cargoManagement.column.client.name',
          })}
          // rules={[{ required: true }]}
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
        className="order_tab"
        size="middle"
        bordered
        scroll={{ x: 'max-content' }}
        // rowSelection={{
        //   selectedRowKeys: selectedRowKeys,
        //   onChange: handleSelectChange,
        // }}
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
        <CargoForm
          currentRow={{ ...(currentRow || {}), client_id: selectCustomer?.id }}
          showEditModal={showEditModal}
          setShowEditModal={() => setShowEditModal(false)}
          editTableList={val => editTableList(val, currentRow)}
        />
      )}
    </div>
  );
});

export default AddTable;
