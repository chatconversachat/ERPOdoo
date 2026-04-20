import {
    getEmbeddedProps,
    StateChangeManager,
    useEmbeddedState,
} from "@html_editor/others/embedded_component_utils";
import { useDateTimePicker } from "@web/core/datetime/datetime_picker_hook";
import { user } from "@web/core/user";
import { ReadonlyEmbeddedDateComponent } from "../../core/date/readonly_date";
const { DateTime } = luxon;

export class EmbeddedDateComponent extends ReadonlyEmbeddedDateComponent {
    static template = "html_editor.EmbeddedDate";

    setup() {
        super.setup();
        this.state = useEmbeddedState(this.props.host);
        this.lastUpdatedDate = this.state.date;

        const pickerProps = () => ({
            type: this.props.type,
            value: DateTime.fromISO(this.state.date, { zone: "utc" }).setZone(user.tz),
        });

        this.dateTimePicker = useDateTimePicker({
            target: "embedded-date",
            onChange: (date) => {
                if (date) {
                    this.state.date = date.toUTC().toISO();
                } else {
                    if (this.lastUpdatedDate !== this.state.date) {
                        this.state.date = this.lastUpdatedDate;
                    }
                }
            },
            onClose: () => {
                this.lastUpdatedDate = this.state.date;
            },
            get pickerProps() {
                return pickerProps();
            },
        });
    }

    get formattedDate() {
        const date = DateTime.fromISO(this.state.date, { zone: "utc" }).setZone(user.tz);
        const local = date.toLocaleString(
            this.props.type === "datetime" ? DateTime.DATETIME_MED : DateTime.DATE_FULL
        );
        return local;
    }

    onClick() {
        this.dateTimePicker.open();
    }
}

export const dateEmbedding = {
    name: "date",
    Component: EmbeddedDateComponent,
    getProps: (host) => ({ host, ...getEmbeddedProps(host) }),
    getStateChangeManager: (config) => new StateChangeManager(config),
};
