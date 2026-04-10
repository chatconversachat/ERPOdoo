import { FormController } from "@web/views/form/form_controller";

import { SaleManagementTemplateDropdown } from "../components/sale_management_template_dropdown";

export class SaleManagementOrderFormController extends FormController {
    static components = {
        ...FormController.components,
        SaleManagementTemplateDropdown,
    };
}
