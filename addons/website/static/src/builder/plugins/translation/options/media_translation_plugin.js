import { BuilderAction } from "@html_builder/core/builder_action";
import { Plugin } from "@html_editor/plugin";
import { withSequence } from "@html_editor/utils/resource";
import { registry } from "@web/core/registry";

export class MediaTranslationPlugin extends Plugin {
    static id = "mediaTranslation";
    static dependencies = ["imagePostProcess"];
    /** @type {import("plugins").WebsiteResources} */
    resources = {
        builder_actions: {
            TranslateMediaSrcAction,
        },
        on_will_save_media_dialog_handlers: withSequence(
            5,
            this.onWillSaveMediaDialogHandlers.bind(this)
        ),
        // As long as image options are not available in translation, prevent
        // from modifying the resizeWidth or the mimetype.
        is_image_supported_for_processing_overrides: () => true,
    };

    async onWillSaveMediaDialogHandlers(elements, { node }) {
        for (const toProcessEl of elements) {
            if (!toProcessEl || !toProcessEl.tagName === "IMG") {
                continue;
            }
            // TODO: this is a one-to-one "translation" of the image. We bring
            // back from the original image all the manipulations that have been
            // done: shape, resizing, filters... But if the image is different,
            // those options should also be adaptable. We should have
            // translation options to handle the new image exactly like what is
            // possible in the builder.
            for (const dataAttr of ["oeTranslationState", "glFilter", "resizeWidth"]) {
                if (node.dataset[dataAttr]) {
                    toProcessEl.dataset[dataAttr] = node.dataset[dataAttr];
                }
            }
        }
    }
}

registry.category("translation-plugins").add(MediaTranslationPlugin.id, MediaTranslationPlugin);

export class TranslateMediaSrcAction extends BuilderAction {
    static id = "translateMediaSrc";
    static dependencies = ["history", "media", "translation"];
    canTimeout = false;

    setup() {
        this.savingMap = {
            images: this.saveImage.bind(this),
            videos: this.saveVideo.bind(this),
            documents: this.saveDocument.bind(this),
        };
    }

    async apply({ editingElement, params: { mainParam: mediaType } }) {
        await new Promise((resolve) => {
            const onClose = this.dependencies.media.openMediaDialog(
                {
                    onlyImages: mediaType === "images",
                    noImages: mediaType !== "images",
                    visibleTabs: [mediaType.toUpperCase()],
                    node: editingElement,
                    save: async (newMediaEl) => {
                        await this.savingMap[mediaType](editingElement, newMediaEl);
                    },
                },
                // Pass the editable to save media on the `ir.ui.view` model,
                // not on `website`, in order to upload as a public image and
                // reuse existing public images.
                this.editable
            );
            onClose.then(resolve);
        });
    }
    /**
     * @param {HTMLElement} el - element whose attribute is translated
     * @param {string} translation - new translation
     * @param {string} originalText - text before the new translation
     * @param {string} attribute - attribute to update in the translation map
     */
    handleTranslationMapHistory(el, translation, originalText, attribute) {
        const updateTranslationMap = this.dependencies.translation.updateTranslationMap;
        this.dependencies.history.applyCustomMutation({
            apply: () => {
                updateTranslationMap(el, translation, attribute);
            },
            revert: () => {
                updateTranslationMap(el, originalText, attribute);
            },
        });
    }

    async saveImage(editingElement, newImgEl) {
        // Replicate all attributes from the new image to the current element,
        // so that the translations are linked to the original element on save.
        const attributesToKeep = ["alt", "title"];
        for (const attr of [...editingElement.attributes]) {
            if (!attributesToKeep.includes(attr)) {
                editingElement.removeAttribute(attr.localName);
            }
        }
        for (const attr of newImgEl.attributes) {
            editingElement.setAttribute(attr.localName, attr.value);
        }
        const elTranslationInfo = this.dependencies.translation.getTranslationInfo(editingElement);
        const originalSrc = elTranslationInfo.src.translation;
        const originalSrcset = elTranslationInfo.srcset?.translation;
        const translatedSrc = editingElement.getAttribute("src");
        this.handleTranslationMapHistory(editingElement, translatedSrc, originalSrc, "src");
        if (originalSrcset) {
            // Hack: we don't have the new srcset yet (it's computed on save).
            // Instead, register the new src: on most images, the actual srcset
            // will be updated on save; on others (e.g. CORS-protected), it will
            // make up for the lack of actual srcset.
            this.handleTranslationMapHistory(
                editingElement,
                translatedSrc,
                originalSrcset,
                "srcset"
            );
        }
        editingElement.classList.add("oe_translated", "o_translated_image_to_save");
        this.trigger("on_media_replaced_handlers", { newMediaEl: editingElement });
    }

    saveVideo(editingElement, newVideoEl) {
        const originalSrc =
            this.dependencies.translation.getTranslationInfo(editingElement)["data-oe-expression"]
                .translation;
        const newSrc = newVideoEl.querySelector("iframe").getAttribute("src");
        editingElement.setAttribute("data-oe-expression", newSrc);
        editingElement.querySelector("iframe").setAttribute("src", newSrc);
        editingElement.classList.add("oe_translated");

        this.handleTranslationMapHistory(editingElement, newSrc, originalSrc, "data-oe-expression");
    }

    saveDocument(editingElement, newFileEl) {
        editingElement.replaceChildren(...newFileEl.children);
        editingElement.dataset.attachmentId = newFileEl.dataset.attachmentId;
        editingElement.querySelector("a.o_link_readonly").classList.add("o_translate_inline");
    }
}
