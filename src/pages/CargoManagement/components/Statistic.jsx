import React from 'react';
import { useIntl } from 'umi';
import styles from './statistic.less';
const Statistic = props => {
  const { formatMessage } = useIntl();
  const { statistic = {} } = props;
  const arr = Object.keys(statistic);
  return (
    <div className={styles.box}>
      <div className={styles.wrap}>
        {arr.map(item => {
          return (
            <div className={styles.item} key={item}>
              <div>
                {formatMessage({
                  id: `page.cargoManagement.statistic.${item}`,
                })}
              </div>
              <div className={styles.statics_value}>{statistic[item]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Statistic;
