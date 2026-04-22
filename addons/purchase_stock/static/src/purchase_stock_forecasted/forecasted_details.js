import { patch } from "@web/core/utils/patch";
import { ForecastedDetails } from "@stock/stock_forecasted/forecasted_details";

patch(ForecastedDetails.prototype, {
    _sameLineRule(line, nextLine) {
        const isSame = super._sameLineRule(line, nextLine);
        const sameMoveIn = line.move_in?.id === nextLine.move_in?.id;
        return isSame && sameMoveIn;
    },
});
