import React, { useEffect, useState } from 'react'
import { TreeSelect } from 'antd'
import { fetchAllMenu } from '@/services/common'

const { SHOW_PARENT } = TreeSelect;
let parentId = 0
const formatMenu = (arr) => {
  if (!Array.isArray(arr)) {
    return []
  }
  return arr.map((item) => {
    const obj = {
      title: item.name,
    }
    console.log(item)
    if (item.sub_data?.length) {
      obj.children = formatMenu(item.sub_data)
      obj.value = `parentId-${parentId++}`
    } else {
      obj.isLeaf = true
      obj.value = item.id
    }
    return obj
  })
}
const AuthTree = (props) => {
  const { value, onChange } = props
  console.log(props)
  const [menuData, setMenuData] = useState([])
  useEffect(() => {
    fetchAllMenu().then((data) => {
      const menuList = data.data || []
      const formatMenuList = formatMenu(menuList)
      console.log(formatMenuList)
      setMenuData(formatMenuList)
    })
  }, [])
  const treeData = [
    {
      title: '首页',
      value: '1',
    },
    {
      title: '系统管理',
      value: '2',
      children: [
        { title: '后台管理员', value: '2-1', isLeaf: true },
        { title: '角色管理', value: '2-2', isLeaf: true },
      ],
    },
    {
      title: '会员管理',
      value: '3',
      children: [
        { title: '会员查询', value: '3-1', isLeaf: true },
        { title: '会员动态', value: '3-2', isLeaf: true },
        { title: '会员审核', value: '3-3', isLeaf: true },
        { title: '会员评论', value: '3-4', isLeaf: true },
      ],
    },
  ]
  return (
    <TreeSelect
      treeData={menuData}
      value={value}
      onChange={onChange}
      treeCheckable
      style={{
      width: '100%',
    }}
    />
  )
}
export default AuthTree
