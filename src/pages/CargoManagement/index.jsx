import { Button, message, Modal, Tree, Form, Checkbox } from 'antd';
import React, { useState, useRef, useEffect } from 'react';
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
import AuthTree from '@/components/AuthTree';
import { dateFormat } from '@/utils/utils';
import {
  fetchCargoList,
  addData,
  editData,
  deleteData,
  exportData,
  saveState,
} from './service';
import {
  COLUMNS_KEYS,
  SEARCH_KEYS,
  SEARCH_CONFIG,
  requestAreaList,
} from './config';
import AddTable from './components/AddTable';
import CargoForm from './components/CargoForm';
import Statistic from './components/Statistic';
import styles from './style.less';
import styled from 'styled-components';
import { getDoubleMessage } from '@/utils/utils';

const Wrap = styled.div`
  .ant-badge-status-text {
    color: black;
    font-size: 12px;
  }
`;
const TableList = props => {
  const CheckboxGroup = Checkbox.Group;
  const { formatMessage } = useIntl();
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentRow, setCurrentRow] = useState();
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkedList, setCheckedList] = useState([]);
  const [tableParams, setTableParams] = useState({});
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [customerData, setCustomerData] = useState();
  const [statistic, setStatistic] = useState();
  const actionRef = useRef();
  const formRef = useRef();
  const addTableRef = useRef();
  const query = props?.location?.query;
  useEffect(() => {
    if (props?.location?.query?.id) {
      setCurrentRow(false);
      //setShowEditModal(true);
      setCustomerData(props?.location?.query);
    }
    if (!showExportModal) {
      return;
    }
    const lastCheckedListStr = localStorage.getItem(
      'cargo-management-export-checked',
    );
    let lastCheckedList = [];
    try {
      lastCheckedList = JSON.parse(lastCheckedListStr);
    } catch (e) {
      lastCheckedList = [];
    }
    setCheckedList(lastCheckedList);
  }, [showExportModal]);
  // 操作配置
  const OPERATE_CONFIG = {
    'page.cargoManagement.operate.add': {
      // 新增
      func: () => {
        setCurrentRow(false);
        setShowEditModal(true);
      },
    },
    'page.common.column.operate.delete': {
      // 删除
      func: () => {
        setOrderStatus(-1);
      },
    },
    'page.cargoManagement.operate.exWarehouse': {
      // 确认出库
      func: () => {
        setOrderStatus(1);
      },
    },
    'page.cargoManagement.operate.receiving': {
      // 确认收货
      func: () => {
        setOrderStatus(2);
      },
    },
    'page.cargoManagement.operate.settlement': {
      // 已结算
      func: () => {
        setOrderStatus(3);
      },
    },
    'page.common.column.operate.export': {
      // 导出
      func: () => {
        setShowExportModal(true);
      },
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
  };
  const setOrderStatus = status => {
    if (!selectedRowKeys.length) {
      message.warning(
        formatMessage({ id: 'page.cargoManagement.tips.select' }),
      );
      return;
    }
    Modal.confirm({
      title: formatMessage({ id: 'page.cargoManagement.tips.confirmBatch' }),
      onOk: async () => {
        const ids = selectedRowKeys;
        await saveState({ ids, status });
        message.success(
          formatMessage({ id: 'page.cargoManagement.tips.batchSuccess' }),
        );
        setSelectedRowKeys([]);
        actionRef.current?.reload();
      },
    });
  };
  const setExWarehouse = () => {};
  const setReceiving = () => {};

  const setSupplementCostPrice = () => {};
  const setSupplementSellingPrice = () => {};
  // 新增
  const handleAdd = async data => {
    try {
      await addData(data);
      const tip = formatMessage({ id: 'page.common.operate.addSuccess' });
      message.success(tip);
      return true;
    } catch (error) {
      return false;
    }
  };
  // 编辑
  const handleEdit = async (data, currentRow) => {
    try {
      await editData({ ...currentRow, ...data });
      const tip = formatMessage({ id: 'page.common.operate.editSuccess' });
      message.success(tip);
      return true;
    } catch (error) {
      return false;
    }
  };
  // 删除
  const handleDelete = record => {
    Modal.confirm({
      title: formatMessage({ id: 'page.common.confirm.delete' }),
      onOk: async () => {
        await deleteData({
          id: record.id,
        });
        message.success(
          formatMessage({ id: 'page.common.operate.deleteSuccess' }),
        );
        actionRef.current?.reload();
        formRef.current?.resetFields();
      },
    });
  };

  // 导出
  const setExport = async () => {
    const fields = checkedList.reduce((obj, key) => {
      obj[key] = getDoubleMessage({
        id: `page.cargoManagement.column.${key}`,
        separator: '::',
      });
      return obj;
    }, {});
    localStorage.setItem(
      'cargo-management-export-checked',
      JSON.stringify(checkedList),
    );
    let res = await exportData({
      ...tableParams,
      fields: fields,
      ids: selectedRowKeys,
    });
    if (res?.data?.link) {
      //window.open(res.data.link);
      window.location.href = res.data.link;
    }
  };

  const handleSelectChange = selectedRowKeys => {
    setSelectedRowKeys(selectedRowKeys);
  };
  const columns = [
    {
      dataIndex: 'index',
      valueType: 'indexBorder',
      width: 48,
      // size: 10,
      fixed: 'left',
    },
    {
      title: getDoubleMessage({ id: `page.cargoManagement.column.date` }),
      dataIndex: 'index',
      hideInTable: true,
      valueType: 'dateRange',
      search: {
        transform: value => ({
          startTime: value[0],
          endTime: value[1],
        }),
      },
    },
    ...COLUMNS_KEYS.map(key => {
      const ohter = SEARCH_CONFIG()[key] || {};
      // 查询默认值
      if (key === 'client.name') {
        ohter.initialValue = query.name || '';
      }
      return {
        title: getDoubleMessage({ id: `page.cargoManagement.column.${key}` }),
        dataIndex: key.split('.'),
        hideInSearch: true,
        width: 80,
        //ellipsis: true,
        ...ohter,
      };
    }),
    {
      title: formatMessage({ id: 'page.common.column.operate' }),
      valueType: 'option',
      fixed: 'right',
      width: 200,
      render: (text, record, _, action) => [
        <a
          key="completeOrderInfo"
          disabled={record.complete == '1'}
          onClick={() => {
            if (record.complete == '1') {
              return;
            }
            setCurrentRow(record);
            setTimeout(() => {
              setShowEditModal(true);
            }, 0);
          }}
        >
          {formatMessage({
            id: 'page.cargoManagement.operate.completeOrderInfo',
          })}
        </a>,
        <a
          key="editable"
          onClick={() => {
            setCurrentRow(record);
            setTimeout(() => {
              setShowEditModal(true);
            }, 0);
          }}
        >
          {formatMessage({ id: 'page.common.column.operate.edit' })}
        </a>,
        <a key="delete" onClick={() => handleDelete(record)}>
          {formatMessage({ id: 'page.common.column.operate.delete' })}
        </a>,
      ],
    },
  ];
  return (
    <Wrap>
      <ProTable
        actionRef={actionRef}
        rowKey="id"
        search={{
          labelWidth: 200,
          split: true,
        }}
        bordered
        className="order_tab"
        size="middle"
        scroll={{ x: 'max-content', y: `calc(100vh - 400px)` }}
        rowSelection={{
          selectedRowKeys: selectedRowKeys,
          onChange: handleSelectChange,
        }}
        rowKey="id"
        toolBarRender={() => {
          return Object.keys(OPERATE_CONFIG).map(key => {
            return (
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
        tableExtraRender={() => <Statistic statistic={statistic}></Statistic>}
        request={(params, sorter, filter) =>
          fetchCargoList({ ...params, sorter, filter }).then(({ data }) => {
            setTableParams(params);
            setStatistic(data.statics);
            return {
              total: data.total,
              data: data.data,
            };
          })
        }
        columns={columns}
      />
      {showEditModal &&
        (currentRow ? (
          <CargoForm
            currentRow={currentRow}
            showEditModal={showEditModal}
            setShowEditModal={() => setShowEditModal(false)}
            editTableList={async val => {
              const success = await handleEdit(val, currentRow);
              if (success) {
                setShowEditModal(false);
                actionRef.current?.reload();
              }
            }}
          />
        ) : (
          <ModalForm
            title={
              currentRow
                ? formatMessage({ id: 'page.common.column.operate.edit' })
                : formatMessage({ id: 'page.cargoManagement.operate.add' })
            }
            width={currentRow ? '800px' : '1200px'}
            layout="horizontal"
            visible={showEditModal}
            formRef={formRef}
            modalProps={{
              onCancel: () => {
                Modal.confirm({
                  title: formatMessage({
                    id: 'page.cargoManagement.confirm.cancel',
                  }),
                  onOk: async () => {
                    setShowEditModal(false);
                  },
                });
              },
            }}
            onFinish={async value => {
              const success = await handleAdd(addTableRef.current);
              if (success) {
                setShowEditModal(false);
                actionRef.current?.reload();
              }
            }}
          >
            <AddTable ref={addTableRef} customerData={customerData}></AddTable>
          </ModalForm>
        ))}
      {showExportModal && (
        <Modal
          title={formatMessage({ id: 'page.cargoManagement.title.export' })}
          width="800px"
          layout="horizontal"
          visible={showExportModal}
          formRef={formRef}
          okText={formatMessage({ id: 'page.cargoManagement.button.export' })}
          onOk={async () => {
            await setExport();
            setShowExportModal(false);
          }}
          onCancel={() => {
            setShowExportModal(false);
          }}
        >
          {/* {
            COLUMNS_KEYS.map((key) => {

            })
          } */}

          <CheckboxGroup
            style={{ marginTop: 10 }}
            options={COLUMNS_KEYS.map(key => {
              return {
                label: getDoubleMessage({
                  id: `page.cargoManagement.column.${key}`,
                  onText: true,
                }),
                value: key,
              };
            })}
            value={checkedList}
            onChange={list => {
              setCheckedList(list);
            }}
          />
        </Modal>
      )}
    </Wrap>
  );
};

export default TableList;
