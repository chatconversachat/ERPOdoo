import { SaleFileUploadListController as BaseSaleFileUploadListController } from '@sale/views/sale_file_upload_list/sale_file_upload_list_controller';
import { SaleManagementTemplateDropdown } from '@sale_management/views/components/sale_management_template_dropdown';

export class SaleManagementFileUploadListController extends BaseSaleFileUploadListController {
    static components = {
        ...BaseSaleFileUploadListController.components,
        SaleManagementTemplateDropdown,
    };
}
