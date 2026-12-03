output "public_zone" {
  description = "Public CED DNS zone for application and asset domains"
  value = {
    id                  = azurerm_dns_zone.public.id
    name                = azurerm_dns_zone.public.name
    resource_group_name = azurerm_dns_zone.public.resource_group_name
  }
}

output "private_dns_zones" {
  description = "Private DNS zones used by Data Factory private endpoints"
  value = {
    datafactory = {
      id = azurerm_private_dns_zone.datafactory.id
    }
    adf = {
      id = azurerm_private_dns_zone.adf.id
    }
  }
}
