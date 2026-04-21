import { Component } from "@odoo/owl";

export class PalettePreviewPopover extends Component {
    static template = "website.PalettePreviewPopover";
    static props = {
        palette: Object,
        close: { type: Function, optional: true },
    };
}

