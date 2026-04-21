import { patch } from "@web/core/utils/patch";
import { _t } from "@web/core/l10n/translation";
import { useService } from "@web/core/utils/hooks";
import { ConfirmationDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import { AccountMoveListController } from "@account/views/account_move_list/account_move_list_controller";


patch(AccountMoveListController.prototype, {
    setup() {
        super.setup();
        this.notification = useService("notification");
        this.dialogService = useService("dialog");
    },

    async _processAccountMovePeppolRecords(accountMoves) {
        const cancelledRecords = accountMoves.filter(rec => rec.state === 'cancel');
        const otherRecords = accountMoves.filter(rec => rec.state !== 'cancel' && rec.state !== 'draft');

        if (cancelledRecords.length > 0) {
            await this.model.orm.call(
                'account.move',
                'button_draft',
                [cancelledRecords.map(rec => rec.id)]
            );
        }

        if (otherRecords.length > 0) {
            await this.model.orm.call(
                'account.move',
                'button_cancel',
                [otherRecords.map(rec => rec.id)]
            );
        }
    },

    async onDeleteSelectedRecords() {
        const model = this.model.root.resModel;

        if (model === 'account.move') {
            const selectedRecords = this.model.root.selection;
            const selectedIds = selectedRecords.map(rec => rec.resId);

            const recordsData = await this.model.orm.read(
                'account.move',
                selectedIds,
                ['peppol_message_uuid', 'name', 'display_name', 'state']
            );

            const peppolRecords = recordsData.filter(rec => rec.peppol_message_uuid);

            if (peppolRecords.length > 0) {
                const peppolNames = peppolRecords.map(rec => rec.name || rec.display_name).join('\n• ');
                const regularIds = selectedIds.filter(id => !peppolRecords.some(p => p.id === id));

                let message = _t(
                    "The following %s Peppol document(s) cannot be deleted and will be set to draft or cancelled:\n\n• %s",
                    peppolRecords.length,
                    peppolNames
                );

                if (regularIds.length > 0) {
                    message += _t(
                        "\n\nThe remaining %s document(s) will be deleted.",
                        regularIds.length
                    );
                }

                message += _t("\n\nDo you want to proceed?");

                this.dialogService.add(ConfirmationDialog, {
                    title: _t("Peppol Documents Cannot Be Deleted"),
                    body: message,
                    confirm: async () => {
                        await this._processAccountMovePeppolRecords(peppolRecords);

                        if (regularIds.length > 0) {
                            await this.model.orm.unlink('account.move', regularIds);
                        }

                        const processedCount = peppolRecords.filter(rec => rec.state !== 'draft').length;

                        this.notification.add(
                            _t(
                                "%(processed)s Peppol document(s) set to draft or cancelled, %(deleted)s document(s) deleted",
                                { processed: processedCount, deleted: regularIds.length }
                            ),
                            { type: 'success' }
                        );

                        await this.model.root.load();
                        this.model.notify();
                    },
                    cancel: () => {},
                    confirmLabel: _t("Yes, Proceed"),
                    cancelLabel: _t("Cancel"),
                });
                
                return;
            }
        }
        
        return super.onDeleteSelectedRecords(...arguments);
    }
});
