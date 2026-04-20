import { getEmbeddedProps } from "@html_editor/others/embedded_component_utils";
import { Component } from "@odoo/owl";
import { user } from "@web/core/user";
const { DateTime } = luxon;

export class ReadonlyEmbeddedDateComponent extends Component {
    static template = "html_editor.ReadonlyEmbeddedDate";
    static props = {
        host: { type: Object },
        date: { type: String },
        type: { type: String, optional: true },
    };
    static defaultProps = {
        type: "date",
    };

    get formattedDate() {
        const date = DateTime.fromISO(this.props.date, { zone: "utc" }).setZone(user.tz);
        const local = date.toLocaleString(
            this.props.type === "datetime" ? DateTime.DATETIME_MED : DateTime.DATE_FULL
        );
        return local;
    }
}

export const readonlyDateEmbedding = {
    name: "date",
    Component: ReadonlyEmbeddedDateComponent,
    getProps: (host) => ({ host, ...getEmbeddedProps(host) }),
};
