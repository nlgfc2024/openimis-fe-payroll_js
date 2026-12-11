/* eslint-disable camelcase */
import React from 'react';
import { injectIntl } from 'react-intl';

import { Grid, Divider } from '@material-ui/core';
import { withStyles, withTheme } from '@material-ui/core/styles';

import {
  formatMessage,
  FormPanel,
  PublishedComponent,
  withModulesManager,
} from '@openimis/fe-core';
import FilterDialog from './FilterDialog';
import PayrollLeftOutPanel from './PayrollLeftOutPanel';
import PayrollStatusPicker from './PayrollStatusPicker';
import PaymentMethodPicker from '../../pickers/PaymentMethodPicker';
import {
  getPaymentPlanBenefitPlan,
  getPaymentPlanValidity,
  isPaymentCycleWithinPaymentPlan,
} from '../../utils/payroll-utils';

const styles = (theme) => ({
  tableTitle: theme.table.title,
  item: theme.paper.item,
  fullHeight: {
    height: '100%',
  },
});

// A payroll's period defaults to its cycle's and may be narrowed within it
// (the backend enforces this too).
const paymentCycleDates = (paymentCycle) => ({
  dateValidFrom: paymentCycle?.startDate ?? null,
  dateValidTo: paymentCycle?.endDate ?? null,
});

class PayrollHeadPanel extends FormPanel {
  onPaymentCycleChange = (paymentCycle) => this.updateAttributes({
    paymentCycle,
    ...paymentCycleDates(paymentCycle),
  });

  // A cycle outside the newly chosen plan's validity is dropped so it has to be picked again.
  onPaymentPlanChange = (paymentPlan) => this.updateAttributes({
    paymentPlan,
    ...(!isPaymentCycleWithinPaymentPlan(this.state.data?.paymentCycle, paymentPlan)
      && { paymentCycle: null, ...paymentCycleDates(null) }),
  });

  render() {
    const {
      edited, classes, intl, readOnly, isPayrollFromFailedInvoices, benefitPlanId,
      modulesManager, canHideDefaultPaymentPlan = false, canHideDefaultPaymentMethod = false,
      canHideDefaultPaymentPoint = false,
    } = this.props;
    const payroll = { ...edited };
    const hideField = (field, canHide = true) => (
      canHide && modulesManager.hideField('payroll', `payroll.form.${field}`)
    );

    const benefitPlan = getPaymentPlanBenefitPlan(payroll?.paymentPlan);
    const paymentPlanValidity = getPaymentPlanValidity(payroll?.paymentPlan);
    const effectiveBenefitPlanId = benefitPlanId || benefitPlan?.id;
    return (
      <>
        <Grid container className={classes.item}>
          {!hideField('paymentPlan', canHideDefaultPaymentPlan) && (
            <Grid item xs={3} className={classes.item}>
              <PublishedComponent
                pubRef="contributionPlan.PaymentPlanPicker"
                required
                filterLabels={false}
                onChange={this.onPaymentPlanChange}
                value={payroll?.paymentPlan}
                readOnly={readOnly}
                benefitPlanId={effectiveBenefitPlanId}
              />
            </Grid>
          )}
          {!hideField('paymentPoint', canHideDefaultPaymentPoint) && (
            <Grid item xs={3} className={classes.item}>
              <PublishedComponent
                pubRef="payroll.PaymentPointPicker"
                withLabel
                withPlaceholder
                filterLabels={false}
                onChange={(paymentPoint) => this.updateAttribute('paymentPoint', paymentPoint)}
                value={payroll?.paymentPoint}
                readOnly={readOnly}
              />
            </Grid>
          )}
          <Grid item xs={3} className={classes.item}>
            <PublishedComponent
              pubRef="paymentCycle.PaymentCyclePicker"
              withLabel
              required
              withPlaceholder
              filterLabels={false}
              onChange={this.onPaymentCycleChange}
              value={payroll?.paymentCycle}
              startDateFrom={paymentPlanValidity.validFrom}
              endDateTo={paymentPlanValidity.validTo}
              readOnly={isPayrollFromFailedInvoices ? !isPayrollFromFailedInvoices : readOnly}
            />
          </Grid>
          {readOnly && !isPayrollFromFailedInvoices && !hideField('status') && (
          <Grid item xs={3} className={classes.item}>
            <PayrollStatusPicker
              required
              withNull={false}
              withLabel
              readOnly={readOnly}
              value={!!payroll?.status && payroll.status}
            />
          </Grid>
          )}
          {!hideField('paymentMethod', canHideDefaultPaymentMethod) && (
            <Grid item xs={3} className={classes.item}>
              <PaymentMethodPicker
                required
                withNull={false}
                readOnly={readOnly}
                value={payroll?.paymentMethod || null}
                onChange={(paymentMethod) => this.updateAttribute('paymentMethod', paymentMethod)}
                label={formatMessage(intl, 'payroll', 'paymentMethod')}
              />
            </Grid>
          )}
          <Grid item xs={3} className={classes.item}>
            <PublishedComponent
              pubRef="core.DatePicker"
              module="payroll"
              label="payroll.dateValidFrom"
              required
              value={payroll.dateValidFrom ? payroll.dateValidFrom : null}
              minDate={payroll?.paymentCycle?.startDate}
              maxDate={payroll.dateValidTo || payroll?.paymentCycle?.endDate}
              onChange={(v) => this.updateAttribute('dateValidFrom', v)}
              readOnly={readOnly || !payroll?.paymentCycle}
            />
          </Grid>
          <Grid item xs={3} className={classes.item}>
            <PublishedComponent
              pubRef="core.DatePicker"
              module="payroll"
              label="payroll.dateValidTo"
              required
              value={payroll.dateValidTo ? payroll.dateValidTo : null}
              minDate={payroll.dateValidFrom || payroll?.paymentCycle?.startDate}
              maxDate={payroll?.paymentCycle?.endDate}
              onChange={(v) => this.updateAttribute('dateValidTo', v)}
              readOnly={readOnly || !payroll?.paymentCycle}
            />
          </Grid>
        </Grid>
        <Divider />
        {!isPayrollFromFailedInvoices && (
          <FilterDialog
            object={benefitPlan}
            objectToSave={payroll}
            moduleName="social_protection"
            objectType="BenefitPlan"
            updateAttribute={this.updateAttribute}
            readOnly={readOnly}
            benefitPlanId={effectiveBenefitPlanId}
          />
        )}
        <PayrollLeftOutPanel jsonExt={payroll?.jsonExt} />
      </>
    );
  }
}

export default withModulesManager(injectIntl(withTheme(withStyles(styles)(PayrollHeadPanel))));
