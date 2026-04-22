import { useState } from "@web/owl2/utils";
import { Component, onWillStart } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

import { useSpreadsheetNotificationStore } from "@spreadsheet/hooks";

import * as spreadsheet from "@odoo/o-spreadsheet";
import { Spreadsheet, Model } from "@odoo/o-spreadsheet";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
export class PublicReadonlySpreadsheet extends Component {
    static template = "spreadsheet.PublicReadonlySpreadsheet";
    static components = { Spreadsheet };
    static props = {
        dataUrl: String,
        mode: { type: String, optional: true },
    };

    setup() {
        useSpreadsheetNotificationStore();
        this.http = useService("http");
        this.state = useState({
            isFilterShown: false,
        });
        onWillStart(async () => {
            await this.createModel();
        });
    }

    get showFilterButton() {
        return (
            this.globalFilters.length > 0 &&
            !this.state.isFilterShown
        );
    }

    get globalFilters() {
        if (!this.data.globalFilters || this.data.globalFilters.length === 0) {
            return [];
        }
        return this.data.globalFilters.filter((filter) => filter.value !== "");
    }

    async createModel() {
        this.data = await this.http.get(this.props.dataUrl);
        this.model = new Model(
            this.data,
            {
                mode: "dashboard",
                custom: {
                    env: this.env,
                    isFrozenSpreadsheet: true,
                },
            },
            this.data.revisions || []
        );
        if (this.env.debug) {
            // eslint-disable-next-line no-import-assign
            spreadsheet.__DEBUG__ = spreadsheet.__DEBUG__ || {};
            spreadsheet.__DEBUG__.model = this.model;
        }
    }
    toggleGlobalFilters() {
        this.state.isFilterShown = !this.state.isFilterShown;
    }
}

registry.category("public_components").add("spreadsheet_dashboard.PublicReadonlySpreadsheet", PublicReadonlySpreadsheet)