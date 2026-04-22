import { registry } from '@web/core/registry';
import { saleFileUploadKanbanView } from '@sale/views/sale_file_upload_kanban/sale_file_upload_kanban_view';
import { SaleManagementFileUploadKanbanController } from './sale_management_file_upload_kanban_controller';

export const saleManagementFileUploadKanbanView = {
    ...saleFileUploadKanbanView,
    Controller: SaleManagementFileUploadKanbanController,
    buttonTemplate: 'sale_management.SaleManagementTemplateKanbanView.Buttons',
};

registry
    .category('views')
    .add('sale_file_upload_kanban', saleManagementFileUploadKanbanView, { force: true });
