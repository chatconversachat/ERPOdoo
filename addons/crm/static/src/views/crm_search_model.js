import { SearchModel } from "@web/search/search_model";
import { onWillStart } from "@odoo/owl";

export class CrmSearchModel extends SearchModel {
    setup() {
        super.setup(...arguments);

        // Retrieve user accessible teams to display in the CRM Team Switcher dropdown.
        // List only updated on page reload.
        onWillStart(async () => {
            this.accessibleCrmTeams = await this.orm
                .cache({
                    type: "disk",
                    callback: (result, hasChanged) => {
                        if (hasChanged) {
                            this.accessibleCrmTeams = result;
                        }
                    },
                })
                .searchRead("crm.team", [['use_opportunities', '=', true]], ["id", "name"], { order: "name asc" });
        });
    }
}
