resource "azurerm_data_factory" "this" {
  name                = "${var.project}-adf-01"
  location            = var.location
  resource_group_name = var.resource_group_name

  public_network_enabled          = false
  managed_virtual_network_enabled = true

  identity {
    type = "SystemAssigned"
  }

  tags = var.tags
}

resource "azurerm_data_factory_integration_runtime_azure" "managed_vnet" {
  name            = "ManagedVNetIR"
  data_factory_id = azurerm_data_factory.this.id
  location        = var.location

  virtual_network_enabled = true
}

# The connection stays "Pending" until approved on the Cosmos DB account.
resource "azurerm_data_factory_managed_private_endpoint" "cosmosdb" {
  name               = "cosmosdb-ced-card-request"
  data_factory_id    = azurerm_data_factory.this.id
  target_resource_id = var.cosmosdb_resource_id
  subresource_name   = "Sql"
}

resource "azurerm_private_endpoint" "adf" {
  name                = "${var.project}-adf-pep-01"
  location            = var.location
  resource_group_name = var.resource_group_name
  subnet_id           = var.private_endpoint_subnet_id

  private_service_connection {
    name                           = "${var.project}-adf-pep-01"
    private_connection_resource_id = azurerm_data_factory.this.id
    is_manual_connection           = false
    subresource_names              = ["dataFactory"]
  }

  private_dns_zone_group {
    name                 = "private-dns-zone-group"
    private_dns_zone_ids = [var.private_dns_zone_datafactory_id]
  }

  tags = var.tags
}

resource "azurerm_private_endpoint" "adf_portal" {
  name                = "${var.project}-adf-portal-pep-01"
  location            = var.location
  resource_group_name = var.resource_group_name
  subnet_id           = var.private_endpoint_subnet_id

  private_service_connection {
    name                           = "${var.project}-adf-portal-pep-01"
    private_connection_resource_id = azurerm_data_factory.this.id
    is_manual_connection           = false
    subresource_names              = ["portal"]
  }

  private_dns_zone_group {
    name                 = "private-dns-zone-group"
    private_dns_zone_ids = [var.private_dns_zone_adf_portal_id]
  }

  tags = var.tags
}
