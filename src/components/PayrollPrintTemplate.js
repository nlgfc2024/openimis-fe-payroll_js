/* eslint-disable react/no-array-index-key */
import React, { forwardRef } from 'react';
import { makeStyles } from '@material-ui/styles';

import { useTranslations, useModulesManager } from '@openimis/fe-core';
import { MODULE_NAME } from '../constants';

const useStyles = makeStyles((theme) => ({
  printContainer: {
    width: '100%',
    padding: theme.spacing(2),
    color: theme.palette.text.primary,
  },
  title: {
    margin: `0 0 ${theme.spacing(2)}px`,
    fontSize: '18px',
    fontWeight: 700,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '11px',
    '& th': {
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
      fontWeight: 700,
      textAlign: 'left',
    },
    '& th, & td': {
      border: `1px solid ${theme.palette.divider}`,
      padding: theme.spacing(0.75),
      verticalAlign: 'top',
    },
    '& tbody tr:nth-of-type(even)': {
      backgroundColor: theme.palette.action.hover,
    },
  },
  numeric: {
    textAlign: 'right',
    whiteSpace: 'nowrap',
  },
  participant: {
    fontWeight: 600,
  },
  empty: {
    textAlign: 'center',
    padding: theme.spacing(3),
  },
  '@media print': {
    printContainer: {
      padding: 0,
    },
    table: {
      '& thead': {
        display: 'table-header-group',
      },
      '& tr': {
        breakInside: 'avoid',
      },
    },
  },
}));

const valueOrDash = (value) => value || '-';

const PayrollPrintTemplate = forwardRef(({ benefitConsumptions = [] }, ref) => {
  const classes = useStyles();
  const modulesManager = useModulesManager();
  const { formatMessage, formatAmount } = useTranslations(MODULE_NAME, modulesManager);

  const location = (benefitConsumption) => [
    benefitConsumption.districtName,
    benefitConsumption.traditionalAuthorityName,
    benefitConsumption.groupVillageHeadName,
  ].filter(Boolean).join(' / ');

  const withdrawalFee = (benefitConsumption) => {
    if (benefitConsumption.withdrawalFee != null) return formatAmount(benefitConsumption.withdrawalFee);
    if (benefitConsumption.withdrawalFeeError) {
      return formatMessage('payroll.benefitConsumption.withdrawalFeeUnavailable');
    }
    return '-';
  };

  return (
    <div ref={ref} className={classes.printContainer}>
      <h1 className={classes.title}>{formatMessage('payroll.paymentRegister.title')}</h1>
      <table className={classes.table}>
        <thead>
          <tr>
            <th>#</th>
            <th>{formatMessage('payroll.benefitConsumption.code')}</th>
            <th>{formatMessage('payroll.paymentRegister.participant')}</th>
            <th>{formatMessage('payroll.benefitConsumption.formNumber')}</th>
            <th>{formatMessage('payroll.paymentRegister.location')}</th>
            <th>{formatMessage('payroll.benefitConsumption.projectName')}</th>
            <th>{formatMessage('payroll.benefitConsumption.dateDue')}</th>
            <th className={classes.numeric}>{formatMessage('payroll.benefitConsumption.amount')}</th>
            <th className={classes.numeric}>{formatMessage('payroll.benefitConsumption.withdrawalFee')}</th>
            <th className={classes.numeric}>{formatMessage('payroll.benefitConsumption.amountToPay')}</th>
            <th>{formatMessage('payroll.benefitConsumption.status')}</th>
          </tr>
        </thead>
        <tbody>
          {benefitConsumptions.length ? benefitConsumptions.map((benefitConsumption, index) => (
            <tr key={benefitConsumption.id || index}>
              <td>{index + 1}</td>
              <td>{valueOrDash(benefitConsumption.code)}</td>
              <td className={classes.participant}>
                {valueOrDash([
                  benefitConsumption.individual?.firstName,
                  benefitConsumption.individual?.lastName,
                ].filter(Boolean).join(' '))}
              </td>
              <td>{valueOrDash(benefitConsumption.formNumber)}</td>
              <td>{valueOrDash(location(benefitConsumption))}</td>
              <td>{valueOrDash(benefitConsumption.projectName)}</td>
              <td>{valueOrDash(benefitConsumption.dateDue)}</td>
              <td className={classes.numeric}>
                {benefitConsumption.amount != null ? formatAmount(benefitConsumption.amount) : '-'}
              </td>
              <td className={classes.numeric} title={benefitConsumption.withdrawalFeeError || ''}>
                {withdrawalFee(benefitConsumption)}
              </td>
              <td className={classes.numeric}>
                {benefitConsumption.amountToPay != null
                  ? formatAmount(benefitConsumption.amountToPay)
                  : '-'}
              </td>
              <td>{valueOrDash(benefitConsumption.status)}</td>
            </tr>
          )) : (
            <tr>
              <td colSpan={11} className={classes.empty}>
                {formatMessage('payroll.paymentRegister.empty')}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
});

export default PayrollPrintTemplate;
