variable "prefix" {
  type        = string
  description = "Project prefix"
}

variable "env_short" {
  type        = string
  description = "Short environment"
}

variable "project" {
  type        = string
  description = "Prefix, short environment and location (e.g. ced-p-itn)"
}

variable "location" {
  type        = string
  description = "Azure region"
}

variable "domain" {
  type        = string
  description = "Domain"
}

variable "tags" {
  type        = map(any)
  description = "Resource tags"
}

variable "resource_group_name" {
  type        = string
  description = "Name of the resource group where resources will be created"
}

variable "subscription_id" {
  type        = string
  description = "ID of the current subscription, used for IAM role assignments"
}

variable "private_endpoint_subnet_id" {
  type        = string
  description = "Private Endpoints subnet id"
}

variable "private_dns_zone_resource_group_name" {
  type        = string
  description = "Resource group that holds the private DNS zones"
}

variable "private_dns_zone_datafactory_id" {
  type        = string
  description = "Private DNS zone id for privatelink.datafactory.azure.net"
}

variable "private_dns_zone_adf_portal_id" {
  type        = string
  description = "Private DNS zone id for privatelink.adf.azure.com"
}

variable "cosmosdb_resource_id" {
  type        = string
  description = "Resource id of the Cosmos DB account the Data Factory connects to"
}

variable "admins_group_object_id" {
  type        = string
  description = "Object id of the Entra group granted Data Factory Contributor"
}
