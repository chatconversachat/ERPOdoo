import { patch } from "@web/core/utils/patch";
import { PosTicketPrinterService } from "@point_of_sale/app/services/pos_ticket_printer_service";

patch(PosTicketPrinterService.prototype, {
    getOrderReceiptData() {
        const data = super.getOrderReceiptData(...arguments);
        data.conditions.simplified_receipt = this.simplifiedReceipt;
        return data;
    },

    async printOrderReceipt(options) {
        try {
            this.simplifiedReceipt = options.simplified || false;
            return await super.printOrderReceipt(...arguments);
        } finally {
            this.simplifiedReceipt = false;
        }
    },
});
