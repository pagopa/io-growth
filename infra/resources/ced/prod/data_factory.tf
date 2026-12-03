data "azuread_group" "admins" {
  display_name = "${local.prefix}-${local.env_short}-adgroup-admin"
}

module "data_factory" {
  source = "../_modules/data_factory"

  prefix          = local.prefix
  env_short       = local.env_short
  project         = local.project
  location        = local.location
  domain          = local.domain
  tags            = local.tags
  subscription_id = data.azurerm_subscription.current.subscription_id

  resource_group_name                  = azurerm_resource_group.data_rg.name
  private_endpoint_subnet_id           = module.azure_core_values.common_pep_snet.id
  private_dns_zone_resource_group_name = module.azure_core_values.network_resource_group_name

  private_dns_zone_datafactory_id = module.dns.private_dns_zones["datafactory"].id
  private_dns_zone_adf_portal_id  = module.dns.private_dns_zones["adf"].id

  cosmosdb_resource_id = module.cosmos_db.cosmos_db.id
}

resource "azurerm_role_assignment" "adf_admins_contributor" {
  scope                = module.data_factory.data_factory.id
  role_definition_name = "Data Factory Contributor"
  principal_id         = data.azuread_group.admins.object_id
}

# Control-plane read, needed by ADF to list databases and containers in linked services.
resource "azurerm_role_assignment" "adf_cosmosdb_reader" {
  scope                = module.cosmos_db.cosmos_db.id
  role_definition_name = "Cosmos DB Account Reader Role"
  principal_id         = module.data_factory.data_factory.principal_id
}

resource "azurerm_cosmosdb_sql_role_assignment" "adf_data_reader" {
  resource_group_name = module.cosmos_db.cosmos_db.resource_group_name
  account_name        = module.cosmos_db.cosmos_db.name
  # Built-in "Cosmos DB Built-in Data Reader" role
  role_definition_id = "${module.cosmos_db.cosmos_db.id}/sqlRoleDefinitions/00000000-0000-0000-0000-000000000001"
  principal_id       = module.data_factory.data_factory.principal_id
  scope              = module.cosmos_db.cosmos_db.id
}
