module "storage_adf" {
  source  = "pagopa-dx/azure-storage-account/azurerm"
  version = "~> 4.1"

  environment = {
    prefix          = var.prefix
    env_short       = var.env_short
    location        = var.location
    domain          = var.domain
    app_name        = "adf"
    instance_number = "01"
  }

  resource_group_name                  = var.resource_group_name
  subnet_pep_id                        = var.private_endpoint_subnet_id
  private_dns_zone_resource_group_name = var.private_dns_zone_resource_group_name

  use_case = "default"

  tags = var.tags
}

resource "azurerm_storage_container" "dfout" {
  depends_on = [module.storage_adf]

  name                  = "dfout"
  storage_account_id    = module.storage_adf.id
  container_access_type = "private"
}
