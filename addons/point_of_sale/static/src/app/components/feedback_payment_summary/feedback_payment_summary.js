import { Component, onMounted } from "@odoo/owl";
import { PriceFormatter } from "../price_formatter/price_formatter";
import { useRef } from "@web/owl2/utils";

export class FeedbackPaymentSummary extends Component {
    static template = "point_of_sale.FeedbackPaymentSummary";
    static components = { PriceFormatter };
    static props = {
        price: { type: String },
        class: { type: String, optional: true },
    };

    setup() {
        this.containerRef = useRef("feedback-summary");
        this.amountRef = useRef("amount");

        onMounted(() => {
            this.scaleText();
        });
    }

    scaleText() {
        const containerWidth = this.containerRef.el.offsetWidth * 0.8; // 80% of the container width to have some space on the sides
        const textWidth = this.amountRef.el.scrollWidth;

        const scale = Math.min(1, containerWidth / textWidth);
        this.amountRef.el.style.transform = `scale(${scale})`;
    }
}
