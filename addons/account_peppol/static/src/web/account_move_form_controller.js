import { patch } from "@web/core/utils/patch";
import { _t } from "@web/core/l10n/translation";
import { useService } from "@web/core/utils/hooks";
import { AlertDialog, ConfirmationDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import { AccountMoveFormController } from "@account/components/account_move_form/account_move_form";


patch(AccountMoveFormController.prototype, {
    setup() {
        super.setup();
        this.notification = useService("notification");
        this.dialogService = useService("dialog");
    },

    _showPeppolConfirmation(message, actionMethod, confirmLabel, successMessage) {
        this.dialogService.add(ConfirmationDialog, {
            title: _t("Peppol Documents: Cannot Delete Invoice"),
            body: message,
            confirm: async () => {
                const record = this.model.root.data;
                await this.model.orm.call('account.move', actionMethod, [[record.id]]);
                this.notification.add(successMessage, { type: 'success' });
                await this.model.root.load();
                this.model.notify();
            },
            cancel: () => {},
            confirmLabel: confirmLabel,
            cancelLabel: _t("No, Keep It"),
        });
    },

    async deleteRecord() {
        const model = this.model.root.resModel;

        if (model === 'account.move') {
            const record = this.model.root.data;
            
            if (record.peppol_message_uuid) {
                if (record.state === 'cancel') {
                    this._showPeppolConfirmation(
                        _t(
                            "Documents send/received via Peppol cannot be deleted.\n\n" +
                            "Would you like to set to draft this document instead?"
                        ),
                        'button_draft',
                        _t("Yes, Set to Draft"),
                        _t("Document set to draft successfully")
                    );
                } else if (record.state === 'draft') {
                    this.dialogService.add(AlertDialog, {
                        title: _t("Cannot Delete Invoice"),
                        body: _t("The peppol document cannot be deleted."),
                        confirmLabel: _t("Close"),
                    });
                } else {
                    this._showPeppolConfirmation(
                        _t(
                            "Documents send/received via Peppol cannot be deleted.\n\n" +
                            "Would you like to cancel this document instead?"
                        ),
                        'button_cancel',
                        _t("Yes, Cancel It"),
                        _t("Document cancelled successfully")
                    );
                }
                return;
            }
        }

        return super.deleteRecord(...arguments);
    }
});
