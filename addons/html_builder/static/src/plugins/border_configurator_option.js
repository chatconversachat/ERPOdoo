import { BaseOptionComponent } from "@html_builder/core/base_option_component";
import { useDomState, useInputBuilderComponent, useInputDebouncedCommit } from "@html_builder/core/utils";
import { useChildRef } from "@web/core/utils/hooks";
import { useRef } from "@web/owl2/utils";

const ROUND_CORNER_SIZES = [
    { value: 12, label: "Card" },
    { value: 100, label: "Pill" },
    { value: 8, label: "Large" },
    { value: 6, label: "Normal" },
    { value: 4, label: "Tiny" },
];

export class BorderConfigurator extends BaseOptionComponent {
    static template = "html_builder.BorderConfiguratorOption";
    static dependencies = ["builderActions"];
    static props = {
        label: { type: String },
        direction: { type: String, optional: true },
        withRoundCorner: { type: Boolean, optional: true },
        withBSClass: { type: Boolean, optional: true },
        action: { type: String, optional: true },
    };
    static defaultProps = {
        withRoundCorner: true,
        withBSClass: true, // TODO remove, and actually configure propertly in caller
        action: "styleAction",
    };

    setup() {
        super.setup();
        this.state = useDomState((editingElement) => ({
            hasBorder: this.hasBorder(editingElement),
        }));
        this.roundCornerSizes = ROUND_CORNER_SIZES;
        this.inputRef = useChildRef();
        const { commit, preview } = useInputBuilderComponent({ id: this.props.id });
        this.commit = commit;
        this.preview = preview;
    }
    getStyleActionParam(param) {
        const property = `border-${this.props.direction ? this.props.direction + "-" : ""}${param}`;
        if (this.props.withBSClass && (param === "width" || param === "radius")) {
            // grep: --box-border-width, --box-border-radius
            return `--box-${property}`;
        }
        return property;
    }
    hasBorder(editingElement) {
        const { getAction } = this.dependencies.builderActions;
        const styleActionValue = getAction("styleAction").getValue({
            editingElement,
            params: {
                mainParam: this.getStyleActionParam("width"),
            },
        });
        const values = (styleActionValue || "0").match(/\d+/g);
        return values.some((value) => parseInt(value) > 0);
    }
    onSelected({ value, extraClass }) {
        // debugger;
        // const myinput = this.inputRef.el;
        // if (myinput) {
        //     myinput.value = value;
        // }
        // this.commit(myinput.value);
        this.action = this.dependencies.builderActions.getAction(this.props.action);
        this.action.apply({
            editingElement: this.env.getEditingElement(),
            params: { mainParam: this.getStyleActionParam("radius"), extraClass },
            value: `${value}px`,
        });
    }
}
