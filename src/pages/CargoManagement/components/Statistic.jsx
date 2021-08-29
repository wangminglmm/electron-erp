import React from 'react'
import {  useIntl } from "umi";
import styles from './statistic.less'
const Statistic  = (props) => {
  const { formatMessage } = useIntl()
  const {statistic} = props
  const arr = Object.keys(statistic)
  console.log(arr)
  return (
    <div className={styles.box}>
      <h2 className={styles.title}>统计</h2>
      <div className={styles.wrap}>
      {
        arr.map((item) => {
          return (
            <div className={styles.item}>
              <div>{formatMessage({id: `page.cargoManagement.statistic.${item}`})}</div>
              <div>{statistic[item]}</div>
            </div>
          )
        })
      }
      </div>


    </div>
  )
}
export default Statistic
