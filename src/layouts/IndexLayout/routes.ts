import { RoutesDataItem } from '@/utils/routes';

/**
 * Index Layout 路由页面
 */
const IndexLayoutRoutes: RoutesDataItem[] = [
  // 系统管理
  {
    icon: 'home',
    title: 'index-layout.menu.systemManagement',
    path: '/system-management',
    redirect: '/system-management/backstage-administrator',
    name: 'systemManagement',
    routes: [
      {
        icon: 'control',
        title: 'index-layout.menu.systemManagement.administrator',
        path: 'backstage-administrator',
        component: '@/pages/SystemManagement/BackstageAdministrator',
        name: 'systemManagement.administrator',
      },
      {
        icon: 'edit',
        title: 'index-layout.menu.systemManagement.roleManagement',
        path: 'role-management',
        component: '@/pages/SystemManagement/RoleManagement',
        name: 'systemManagement.roleManagement',
      },
    ],
  },
  // 客户管理
  {
    icon: 'home',
    title: 'index-layout.menu.customerManagement',
    path: '/customer-management',
    component: '@/pages/CustomerManagement',
    name: 'customerManagement',
  },
  // 货物管理
  {
    icon: 'home',
    title: 'index-layout.menu.cargoManagement',
    path: '/cargo-management',
    name: 'cargoManagement',
    redirect: '/cargo-management/list',
    routes: [
      {
        title: 'index-layout.menu.cargoManagement.list',
        path: 'list',
        component: '@/pages/CargoManagement',
        name: 'customerManagement.list',
      },
      {
        title: 'index-layout.menu.areaManagement',
        path: '/cargo-management/area-list',
        component: '@/pages/AreaManagement',
        name: 'areaManagement',
      },
    ],
  },
];

export default IndexLayoutRoutes;
