import { registry } from '@web/core/registry';
import { saleFileUploadListView } from '@sale/views/sale_file_upload_list/sale_file_upload_list_view';
import { SaleManagementFileUploadListController } from './sale_management_file_upload_list_controller';

export const saleManagementFileUploadListView = {
    ...saleFileUploadListView,
    Controller: SaleManagementFileUploadListController,
    buttonTemplate: 'sale_management.SaleManagementTemplateListView.Buttons',
};

registry
    .category('views')
    .add('sale_file_upload_list', saleManagementFileUploadListView, { force: true });
