import { _t } from "@web/core/l10n/translation";
import { AlertDialog, ConfirmationDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import OrderPaymentValidation from "@point_of_sale/app/utils/order_payment_validation";
import { markup } from "@odoo/owl";
import { patch } from "@web/core/utils/patch";

patch(OrderPaymentValidation.prototype, {
    setup(vals) {
        super.setup(...arguments);
        this.dialog = this.pos.env.services.dialog;
    },
    async finalizeValidation() {
        const potentialValidationError = await super.finalizeValidation(...arguments);

<<<<<<< d58f4ed332af35f6de26a93f07adf05368731e20:addons/l10n_sa_edi_pos/static/src/app/utils/order_payment_validation.js
||||||| 221e0123a9ab4499881c49e37883c7a59f45612e:addons/l10n_sa_edi_pos/static/src/overrides/components/payment_screen/payment_screen.js
patch(PaymentScreen.prototype, {
    //@Override
    async _finalizeValidation() {
        await super._finalizeValidation(...arguments);
        const order = this.currentOrder;
=======
patch(PaymentScreen.prototype, {
    //@Override
    shouldDownloadInvoice() {
        // For SA companies the PDF is deferred (generated on demand). Skip the
        // automatic post-checkout download so the cashier is never presented
        // with a proforma instead of the real invoice.
        if (this.currentOrder?.isSACompany) {
            return false;
        }
        return super.shouldDownloadInvoice();
    },
    //@Override
    async _finalizeValidation() {
        await super._finalizeValidation(...arguments);
        const order = this.currentOrder;
>>>>>>> 68d2b46710f8e94f3a56da65d432b5e027bd850f:addons/l10n_sa_edi_pos/static/src/overrides/components/payment_screen/payment_screen.js
        // note: isSACompany guarantees order.is_to_invoice()
        // expect for cases like deposit and settlement
        // Skip if invoice is not mandatory(Ex: settlement)
        // Skips entirely if journal is not onboarded or electronic invoicing is not selected
        if (
            this.order.isInvoiceMandatoryForSA() &&
            this.order.finalized &&
            !this.order.l10n_sa_invoice_qr_code_str
        ) {
            const orderError = _t(
                "%s by going to Backend > Orders > Invoice",
                this.order.pos_reference
            );
            const href = `/odoo/customer-invoices/${this.order?.raw?.account_move}`;
            const link = markup`<a target="_blank" href=${href} class="text-info fw-bolder">${_t(
                "Invoice"
            )}</a>`;
            const errorInfo = this.order.raw.account_move ? link : orderError;
            const message = _t(
                `The Receipt and Invoice generated here are not valid documents as there is ` +
                    `an error in their processing. You need to resolve the errors first in %s` +
                    `. Upon Successful submission, you can reprint the Invoice and the Receipt.`,
                errorInfo
            );

            this.dialog.add(ConfirmationDialog, {
                title: _t("ZATCA Validation Error"),
                body: message,
            });
        }
        return potentialValidationError;
    },

    async validateOrder(isForceValidate) {
        const order = this.order;
        // the isAnySettleLine() is only available if enterprise:pos_settle_due module is installed
        const settleLineCount = order.lines.filter((line) => line.isAnySettleLine?.()).length;
        if (settleLineCount && settleLineCount !== order.lines.length) {
            return this.dialog.add(AlertDialog, {
                title: _t("Settlement Error"),
                body: _t(
                    "Please remove the new order lines from the order to proceed with the settlement."
                ),
            });
        }
        await super.validateOrder(...arguments);
    },
});
