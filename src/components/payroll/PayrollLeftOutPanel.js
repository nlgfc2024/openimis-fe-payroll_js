import React from 'react';
import { injectIntl } from 'react-intl';

import {
  Accordion, AccordionDetails, AccordionSummary, Divider, Typography,
} from '@material-ui/core';
import { withStyles, withTheme } from '@material-ui/core/styles';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';

import { formatMessageWithValues, Table } from '@openimis/fe-core';
import { getPayrollLeftOut } from '../../utils/payroll-utils';

const styles = (theme) => ({
  // Sit on the form like the filter sections above it, not as a raised white card.
  accordion: {
    backgroundColor: theme.paper.paper.backgroundColor,
    boxShadow: 'none',
    '&:before': {
      display: 'none',
    },
  },
  details: {
    flexDirection: 'column',
  },
});

// Who the payroll's calculation did not pay, and why; nothing when everyone was paid.
function PayrollLeftOutPanel({ intl, classes, jsonExt }) {
  const leftOut = getPayrollLeftOut(jsonExt);
  if (!leftOut) return null;
  const { count, items } = leftOut;

  return (
    <>
      <Divider />
      <Accordion className={classes.accordion} square>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2">
            {formatMessageWithValues(intl, 'payroll', 'payroll.leftOut.title', { count })}
          </Typography>
        </AccordionSummary>
        <AccordionDetails className={classes.details}>
          {items.length < count && (
            <Typography variant="caption">
              {formatMessageWithValues(intl, 'payroll', 'payroll.leftOut.firstListed', { shown: items.length })}
            </Typography>
          )}
          <Table
            module="payroll"
            headers={['payroll.leftOut.beneficiary', 'payroll.leftOut.project', 'payroll.leftOut.reason']}
            items={items}
            itemFormatters={[
              (item) => item.beneficiary || '',
              (item) => item.project || '',
              (item) => item.reason || '',
            ]}
          />
        </AccordionDetails>
      </Accordion>
    </>
  );
}

export default injectIntl(withTheme(withStyles(styles)(PayrollLeftOutPanel)));
