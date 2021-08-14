import React from 'react';

import styles from '../style.less';

export interface RightFooterProps {}

const RightFooter: React.FC<RightFooterProps> = () => {
  return (
    <div className={styles['indexlayout-right-footer']}>
      {/* <div>Copyright © 2020 LIQINGSONG.CC, All Rights Reserved</div> */}
    </div>
  );
};

export default RightFooter;
