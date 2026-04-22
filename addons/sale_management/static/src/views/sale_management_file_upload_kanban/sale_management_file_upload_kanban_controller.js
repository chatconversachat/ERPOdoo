import { SaleFileUploadKanbanController as BaseSaleFileUploadKanbanController } from '@sale/views/sale_file_upload_kanban/sale_file_upload_kanban_controller';
import { SaleManagementTemplateDropdown } from '@sale_management/views/components/sale_management_template_dropdown';

export class SaleManagementFileUploadKanbanController extends BaseSaleFileUploadKanbanController {
    static components = {
        ...BaseSaleFileUploadKanbanController.components,
        SaleManagementTemplateDropdown,
    };
}
