module "adf_storage_role_assignment" {
  source  = "pagopa-dx/azure-role-assignments/azurerm"
  version = "~> 5.0"

  principal_id    = azurerm_data_factory.this.identity[0].principal_id
  subscription_id = var.subscription_id

  storage_blob = [
    {
      storage_account_name = module.storage_adf.name
      resource_group_name  = var.resource_group_name
      container_name       = azurerm_storage_container.dfout.name
      role                 = "writer"
      description          = "Allow ADF managed identity to read and write blobs in its dedicated storage account"
    }
  ]
}

resource "azurerm_role_assignment" "admins_contributor" {
  scope                = azurerm_data_factory.this.id
  role_definition_name = "Data Factory Contributor"
  principal_id         = var.admins_group_object_id
}
