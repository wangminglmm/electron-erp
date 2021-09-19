import React from 'react';
import { parse } from 'querystring';
import moment from 'moment';
import { localeInfo } from 'umi';
/* eslint no-useless-escape:0 import/prefer-default-export:0 */

const reg = /(((^https?:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+(?::\d+)?|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?)$/;
export const isUrl = path => reg.test(path);
export const isAntDesignPro = () => {
  if (ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION === 'site') {
    return true;
  }

  return window.location.hostname === 'preview.pro.ant.design';
}; // For the official demo site, it is used to turn off features that are not needed in the real development environment

export const isAntDesignProOrDev = () => {
  const { NODE_ENV } = process.env;

  if (NODE_ENV === 'development') {
    return true;
  }

  return isAntDesignPro();
};
export const getPageQuery = () => parse(window.location.href.split('?')[1]);

export const dateFormat = (time, dataFormat = 'YYYY-MM-DD HH:mm:ss') =>
  moment(time).format(dataFormat);

export const getDoubleMessage = ({ id, onText, separator }: { id: string, onText: boolean, separator: string },) => {
  const cnMsg = localeInfo['zh-CN']?.messages?.[id];
  const ruMsg = localeInfo['ru-RU']?.messages?.[id];
  if (separator) {
    return `${cnMsg}${separator}${ruMsg}`
  }
  if (onText) {
    return `${cnMsg}(${ruMsg})`
  }
  return (
    <div>
      <div>{`${cnMsg}`}</div>
      <div>{ruMsg}</div>
    </div>
  );
};
