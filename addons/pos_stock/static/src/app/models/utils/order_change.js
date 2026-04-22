import { PosOrder } from "@point_of_sale/app/models/pos_order";
import { patch } from "@web/core/utils/patch";
import { _t } from "@web/core/l10n/translation";

patch(PosOrder.prototype, {
    get preparationChanges() {
        const changes = super.preparationChanges;
        for (const changeMap of [
            changes.addedQuantity,
            changes.removedQuantity,
            changes.noteUpdate,
        ]) {
            for (const change of Object.values(changeMap)) {
                const line = change.lines[0];
                const trackingStr = line.product_id?.tracking === "lot" ? _t("Lot:") : _t("SN:");
                change.data.pack_lot_lines = line.pack_lot_ids?.map(
                    (l) => `${trackingStr} ${l.lot_name}`
                );
            }
        }
        return changes;
    },
});
