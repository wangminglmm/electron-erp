export interface SettingsType {
  /**
   * 站点名称
   */
  siteTitle: string;

  /**
   * 顶部菜单开启
   */
  topNavEnable: boolean;

  /**
   * 头部固定开启
   */
  headFixed: boolean;

  /**
   * 站点本地存储Token 的 Key值
   */
  siteTokenKey: string;
  /**
   * 站点本地存储用户名 的 Key值
   */
  siteUserNameKey: string;
  /**
   * Ajax请求头发送Token 的 Key值
   */
  ajaxHeadersTokenKey: string;

  /**
   * Ajax返回值不参加统一验证的api地址
   */
  ajaxResponseNoVerifyUrl: string[];

  /**
   * iconfont.cn 项目在线生成的 js 地址
   */
  iconfontUrl: string[];

  /**
   * 404 模板路径
   */
  notFoundComponent: string;
  /**
   * 404 货物管理模板路径
   */
  downloadUrl: string;
  apiDomain: string;
}

const settings: SettingsType = {
  siteTitle: 'erp',
  topNavEnable: false,
  headFixed: true,
  siteTokenKey: 'login_token',
  siteUserNameKey: 'login_username',
  ajaxHeadersTokenKey: 'Authorization',
  ajaxResponseNoVerifyUrl: [
    '/user/login', // 用户登录
    '/user/info', // 获取用户信息
  ],
  iconfontUrl: [],
  notFoundComponent: '@/pages/404',
  downloadUrl: 'http://120.78.179.163:8888/static/excel/import.xlsx',
  apiDomain: 'http://120.78.179.163:8888',
};

export default settings;
