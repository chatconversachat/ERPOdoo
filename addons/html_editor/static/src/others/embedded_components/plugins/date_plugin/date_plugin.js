import { Plugin } from "@html_editor/plugin";
import { parseHTML } from "@html_editor/utils/html";
import { withSequence } from "@html_editor/utils/resource";
import { DateTimePickerPopover } from "@web/core/datetime/datetime_picker_popover";
import { _t } from "@web/core/l10n/translation";
import { renderToString } from "@web/core/utils/render";
import { reactive } from "@web/owl2/utils";
const { DateTime } = luxon;

export class DatePlugin extends Plugin {
    static id = "date";
    static dependencies = ["history", "overlay", "dom"];

    resources = {
        user_commands: [
            {
                id: "insertDateToday",
                title: _t("Today"),
                description: _t("Insert today's date"),
                icon: "fa-calendar",
                run: () => {
                    this.insertDate(DateTime.now(), "date");
                },
            },
            {
                id: "insertDateTimeToday",
                title: _t("Hour"),
                description: _t("Insert the current time"),
                icon: "fa-calendar",
                run: () => {
                    this.insertDate(DateTime.now(), "datetime");
                },
            },
            {
                id: "insertDate",
                title: _t("Date"),
                description: _t("Insert any date"),
                icon: "fa-calendar",
                run: () => {
                    this.openDateTimePicker("date");
                },
            },
            {
                id: "insertDateTime",
                title: _t("Date and Time"),
                description: _t("Insert any date and time"),
                icon: "fa-calendar",
                run: () => {
                    this.openDateTimePicker("datetime");
                },
            },
        ],

        powerbox_categories: withSequence(20, { id: "date", name: _t("Date") }),

        powerbox_items: [
            {
                commandId: "insertDateToday",
                categoryId: "date",
            },
            {
                commandId: "insertDateTimeToday",
                categoryId: "date",
            },
            {
                commandId: "insertDate",
                categoryId: "date",
            },
            {
                commandId: "insertDateTime",
                categoryId: "date",
            },
        ],
    };

    setup() {
        this.overlay = this.dependencies.overlay.createOverlay(DateTimePickerPopover, {
            hasAutofocus: true,
            className: "popover",
        });
    }

    openDateTimePicker(type = "date") {
        const pickerProps = reactive({
            value: DateTime.now(),
            type,
            onSelect: (date) => {
                if (type === "date") {
                    this.insertDate(date, type);
                    this.overlay.close();
                } else {
                    pickerProps.value = date;
                }
            },
            onReset: () => {},
        });
        this.overlay.open({
            props: {
                pickerProps,
                close: () => {
                    this.insertDate(pickerProps.value, type);
                    this.overlay.close();
                },
            },
        });
    }

    insertDate(date, type) {
        const dateUTC = date.toUTC().toISO();
        const dateEl = parseHTML(
            this.document,
            renderToString("html_editor.EmbeddedDateBlueprint", {
                embeddedProps: JSON.stringify({ date: dateUTC, type }),
            })
        );

        this.dependencies.dom.insert(dateEl);
        this.dependencies.history.addStep();
    }
}
