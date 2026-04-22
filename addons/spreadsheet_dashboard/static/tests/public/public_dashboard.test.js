import {
    contains,
    getMockEnv,
    mockService,
    mountWithCleanup,
    patchWithCleanup,
} from "@web/../tests/web_test_helpers";
import { defineSpreadsheetModels } from "@spreadsheet/../tests/helpers/data";
import { animationFrame, beforeEach, describe, expect, getFixture, test } from "@odoo/hoot";

import { THIS_YEAR_GLOBAL_FILTER } from "@spreadsheet/../tests/helpers/global_filter";
import { addGlobalFilter } from "@spreadsheet/../tests/helpers/commands";
import { freezeOdooData } from "@spreadsheet/helpers/model";
import { createModelWithDataSource } from "@spreadsheet/../tests/helpers/model";
import { browser } from "@web/core/browser/browser";
import { PublicSpreadsheetDashboard } from "../../src/public/public_dashboard";

defineSpreadsheetModels();

/**
 * Mount public dashboard component with the given data
 * @returns {Promise<HTMLElement>}
 */
async function mountPublicSpreadsheetDashboard(dataUrl) {
    const env = getMockEnv();
    env.isFrozenSpreadsheet = () => true;
    const component = await mountWithCleanup(PublicSpreadsheetDashboard, {
        props: {
            dataUrl,
        },
        env,
    });
    await animationFrame();
    return {
        fixture: getFixture(),
        model: component.model,
    };
}

let data;
mockService("http", {
    get: (route, params) => {
        if (route === "dashboardDataUrl") {
            return data;
        }
    },
});

test("show dashboard in dashboard mode when there are global filters", async function () {
    const { model } = await createModelWithDataSource();
    await addGlobalFilter(model, THIS_YEAR_GLOBAL_FILTER);
    data = await freezeOdooData(model);
    const { fixture } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
    const filterButton = fixture.querySelector(".o-public-spreadsheet-filter-button");
    expect(filterButton).toBeVisible();
});

test("show dashboard in dashboard mode when there are no global filters", async function () {
    const { model } = await createModelWithDataSource();
    data = await freezeOdooData(model);
    const { fixture } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
    const filterButton = fixture.querySelector(".o-public-spreadsheet-filter-button");
    expect(filterButton).toBe(null);
});

test("click filter button can show all filters", async function () {
    const { model } = await createModelWithDataSource();
    await addGlobalFilter(model, THIS_YEAR_GLOBAL_FILTER);
    data = await freezeOdooData(model);
    const { fixture } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
    await contains(".o-public-spreadsheet-filter-button").click();
    expect(fixture.querySelector(".o-public-spreadsheet-filters")).toBeVisible();
    expect(fixture.querySelector(".o-public-spreadsheet-filter-button")).toBe(null);
});

test("click close button in filter panel will close the panel", async function () {
    const { model } = await createModelWithDataSource();
    await addGlobalFilter(model, THIS_YEAR_GLOBAL_FILTER);
    data = await freezeOdooData(model);
    const { fixture } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
    await contains(".o-public-spreadsheet-filter-button").click();
    await contains(".o-public-spreadsheet-filters-close-button").click();
    expect(fixture.querySelector(".o-public-spreadsheet-filter-button")).toBeVisible();
    expect(fixture.querySelector(".o-public-spreadsheet-filters")).toBe(null);
});

test.tags("desktop");
test("Disable copy button in public spreadsheets", async function () {
    const { model } = await createModelWithDataSource();
    await addGlobalFilter(model, THIS_YEAR_GLOBAL_FILTER);
    data = await freezeOdooData(model);
    const { fixture } = await mountPublicSpreadsheetDashboard("dashboardDataUrl", "spreadsheet");
    await contains(".o-topbar-menu[data-id='edit']").click();
    expect(fixture.querySelector(".o-menu-item[data-name='copy']")).toHaveClass("disabled");
});

describe("sheet_id URL synchronization", () => {
    beforeEach(async () => {
        const { model } = await createModelWithDataSource({
            spreadsheetData: {
                sheets: [
                    { id: "sheet1", name: "Sheet1" },
                    { id: "sheet2", name: "Sheet2" },
                ],
            },
        });
        data = await freezeOdooData(model);
    });

    test("activates sheet from URL on initialization", async () => {
        patchWithCleanup(browser.location, {
            href: `${browser.location.href}?sheet_id=sheet2`,
        });
        const { model } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
        expect(model.getters.getActiveSheetId()).toBe("sheet2");
    });

    test("falls back to the first sheet and syncs the URL when sheet_id is invalid", async () => {
        patchWithCleanup(browser.location, {
            href: `${browser.location.href}?sheet_id=unknown`,
        });
        const { model } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
        expect(new URL(browser.location.href).searchParams.get("sheet_id")).toBe("sheet1");
        expect(model.getters.getActiveSheetId()).toBe("sheet1");
    });

    test("falls back to the first sheet and syncs the URL when sheet_id is absent", async () => {
        const { model } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
        expect(model.getters.getActiveSheetId()).toBe("sheet1");
        expect(new URL(browser.location.href).searchParams.get("sheet_id")).toBe("sheet1");
    });

    test("syncs the URL when the active sheet changes", async () => {
        const { model } = await mountPublicSpreadsheetDashboard("dashboardDataUrl");
        model.dispatch("ACTIVATE_SHEET", {
            sheetIdFrom: "sheet1",
            sheetIdTo: "sheet2",
        });
        expect(new URL(browser.location.href).searchParams.get("sheet_id")).toBe("sheet2");
    });
});
