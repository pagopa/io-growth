resource "azurerm_logic_app_workflow" "this" {
  name                = "${local.project}-ced-la-01"
  location            = local.location
  resource_group_name = azurerm_resource_group.data_rg.name

  identity {
    type = "SystemAssigned"
  }

  tags = local.tags

  lifecycle {
    # Workflow definition and connections are managed from the portal designer.
    ignore_changes = [parameters, workflow_parameters]
  }
}

resource "azurerm_monitor_metric_alert" "logic_app_runs_failed" {
  name                = "[CED] ${azurerm_logic_app_workflow.this.name} run failed"
  resource_group_name = azurerm_resource_group.data_rg.name
  scopes              = [azurerm_logic_app_workflow.this.id]
  description         = "At least one run of the ${azurerm_logic_app_workflow.this.name} logic app failed."
  severity            = 1
  frequency           = "PT1H"
  window_size         = "PT6H"

  criteria {
    metric_namespace = "Microsoft.Logic/workflows"
    metric_name      = "RunsFailed"
    aggregation      = "Total"
    operator         = "GreaterThan"
    threshold        = 0
  }

  action {
    action_group_id = azurerm_monitor_action_group.ced_error_action_group.id
  }

  tags = local.tags
}

module "logic_app_role_assignments" {
  source  = "pagopa-dx/azure-role-assignments/azurerm"
  version = "~> 5.0"

  principal_id    = azurerm_logic_app_workflow.this.identity[0].principal_id
  subscription_id = data.azurerm_subscription.current.subscription_id

  key_vault = [
    {
      name                = data.azurerm_key_vault.common.name
      resource_group_name = module.azure_core_values.common_resource_group_name
      description         = "Allow logic app to read secrets"
      roles = {
        secrets = "reader"
      }
    }
  ]
}
