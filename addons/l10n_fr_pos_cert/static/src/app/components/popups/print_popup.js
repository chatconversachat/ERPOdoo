import { patch } from "@web/core/utils/patch";
import { _t } from "@web/core/l10n/translation";
import { useTrackedAsync } from "@point_of_sale/app/hooks/hooks";
import { PrintPopup } from "@point_of_sale/app/components/popups/print_popup/print_popup";

patch(PrintPopup.prototype, {
    setup() {
        super.setup(...arguments);
        this.doSimplifiedPrint = useTrackedAsync(() =>
            this.pos.ticketPrinter.printOrderReceipt({ order: this.order, simplified: true })
        );
    },

    get printList() {
        const list = super.printList;
        if (this.pos.config.simplified_receipt) {
            list.push({
                label: _t("Print Simplified Receipt"),
                method: () => this.doSimplifiedPrint?.call(),
                status: this.doSimplifiedPrint?.status,
                icon: "fa-file-text-o",
                isPrimary: false,
            });
        }

        const primaryIndex = list.findIndex((item) => item.isPrimary);
        if (list.length % 2 && primaryIndex >= 0) {
            list.push(...list.splice(primaryIndex, 1));
        }

        return list;
    },
});
