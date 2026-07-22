---
description: Mandatory rules and best practices for Cloud infrastructure provisioning using SISIFO X for IOP Finance applications. Provides guidance for Terraform recipes, IaC organization and Azure Cloud deployment workflows.
author: IOP Finance Team
version: 1.0
tags:
  [
    "iop-finance",
    "cloud",
    "azure",
    "sisifox",
    "terraform",
    "iac",
    "infrastructure",
  ]
---

# IOP Finance Cloud Rules

## Objective

This document defines **MANDATORY rules** for AI agents and developers working with SISIFO X to manage Cloud infrastructure for IOP Finance applications. When working with IOP Finance Cloud infrastructure, you MUST follow these rules to ensure:

- ✅ Correct Terraform tfvars configuration and file organization
- ✅ Proper Cloud Account selection and usage
- ✅ Compliance with IOP Finance naming conventions and standards
- ✅ Successful infrastructure deployment in Azure via SISIFO X

**🤖 AI Agent Instructions**: Before making ANY changes to IOP Finance Cloud infrastructure code, you MUST validate against the rules in this document. Use the verification checklists provided throughout to ensure compliance.

## Overview

The IOP Finance vertical is undergoing a paradigm shift from **OpenShift OnPremise** to **Azure Cloud** platforms. This transformation affects not only application deployments but also the entire infrastructure and associated services management approach.

### Key Changes

- **Platform Migration**: Moving from OpenShift OnPremise to Azure Cloud (iopfinance1 platform)
- **Infrastructure Management**: Transitioning from manual requests (forms, Cloud Portal, DevHub features) to **self-provisioning via Infrastructure as Code (IaC)** using SISIFO X
- **Responsibility Model**: Each application team is now responsible for provisioning, configuring, and maintaining their own infrastructure
- **Organization Strategy**: Hierarchical Cloud Account structure with a main Finance vertical account and linked sub-accounts per application
- **⚠️ Dynamic Application Landscape**: The list of Finance applications is continuously evolving. AI agents MUST NOT rely on static lists for validation - always verify account patterns and recommend checking SISIFO X for current state

## 🤖 AI Agent Quick Reference Guide

**When to Apply This Rule**: This rule applies when:

- Working with IOP Finance applications (`app-*` repositories)
- Creating or modifying Terraform infrastructure code in `iac/sisifox/` directory
- Creating tfvars files for SISIFO X deployments
- Any Cloud infrastructure task for Finance vertical

**⚠️ CRITICAL - SISIFO X Stacks are Dynamic**:

- Stacks are **living Terraform templates** that change over time
- **ALWAYS** attempt to find the stack's GitHub repository to read the current README.md
- If repository not found, **ASK USER** for the exact repository URL or stack coordinates
- If no information available, use dcnmaster reference but **WARN USER** about potential outdated parameters
- **NEVER** generate configuration blindly without verification or user acknowledgment

**📦 IMPORTANT - Azure Blob Storage Requires SPN**:

- Blob Storage needs an SPN for programmatic access - created via **DevHub SECURITY tab**
- SPNs have **NO permissions by default** - must be configured via RBAC or requested from IOP Support

**⚠️ IMPORTANT - Repository Types**:

- **`app-*` repositories**: Contain ONLY infrastructure code (`iac/sisifox/` with `.tfvars` files). These rules apply here.
- **`mic-*`, `wsc-*`, `spa-*` repositories**: Contain deployable artifacts (microservices, web clients, SPAs). These have their own `paas/deployments.yml` for PaaS CD deployment configuration, which is OUT OF SCOPE for these infrastructure rules.

### Understanding Repository Types

**Infrastructure Repositories** (`app-*`):

- Purpose: Provision Cloud infrastructure resources (databases, storage, networking, etc.)
- Location: `iac/sisifox/` directory
- Content: Terraform tfvars files for SISIFO X recipes
- Examples: `app-dcnmaster`, `app-pjsfiextr`, `app-shoppcartc`
- **NO** `deployments.yml` file

**Deployable Artifact Repositories** (`mic-*`, `wsc-*`, `spa-*`):

- Purpose: Application code that deploys to runtime environments
- Location: `paas/deployments.yml` for deployment configuration
- Content: Application source code + deployment settings
- Examples: `mic-petstorebackend`, `wsc-karatelabs`, `spa-petstoreweb`
- **YES** contains `paas/deployments.yml` for PaaS CD

**🚨 Critical Distinction**:

- **Infrastructure provisioning** (SISIFO X + tfvars in `app-*`) is SEPARATE from **artifact deployment** (PaaS CD + deployments.yml in `mic-*`/`wsc-*`/`spa-*`)
- This document covers ONLY infrastructure provisioning in `app-*` repositories
- For deployment configuration of `mic-*`/`wsc-*`/`spa-*` artifacts, refer to [PaaS CD documentation](https://paas-cd.docs.inditex.dev)

**Example Workflow**:

1. **Step 1 (Infrastructure)**: Use `app-dcnmaster` repository → Create `iac/sisifox/pre/dcnmaster-pre-esc1-postgresql.tfvars` → Deploy with SISIFO X → PostgreSQL database provisioned in Azure
2. **Step 2 (Application)**: Use `mic-dcnmaster` repository → Create `paas/deployments.yml` + `paas/config_paas/configmap.yml` → Deploy with PaaS CD → Microservice deployed to `iopfinance1` platform using the database from Step 1

**Critical Validation Flow for AI Agents**:

```
START: User requests IOP Finance Cloud infrastructure
  ↓
[1] VALIDATE: Application ID format is valid?
  → Format invalid: STOP → Reject (must be lowercase, alphanumeric, no "app-" prefix)
  → Format valid: Continue
  ↓
[2] VERIFY: Cloud Account naming pattern follows convention?
  → Pattern: azure_{app-id}_{env}_all
  → Pattern correct: Continue
  → Pattern incorrect: STOP → Fix pattern
  ↓
[3] CHECK: Can confirm Cloud Account exists in SISIFO X?
  → Uncertain: WARN → Recommend user verify with contacts before proceeding
  → Confirmed exists: Continue
  → Confirmed NOT exists: STOP → Inform user to request Linked Cloud Account
  ↓
[4] VALIDATE: Environment is "pre" or "pro"?
  → NO: STOP → Reject (only pre/pro allowed, not dev/prod/staging)
  → YES: Continue
  ↓
[5] VALIDATE: Region is EXACTLY "esc1"?
  → NO: STOP → Reject (only esc1 allowed, no exceptions)
  → YES: Continue
  ↓
[6] VERIFY: No credentials/secrets in code?
  → Contains secrets: STOP → Remove secrets, use SISIFO X abstraction
  → Clean: Continue
  ↓
[7] VERIFY: Naming convention matches pattern?
  → NO: STOP → Fix: {app-id}-{env}-esc1-{resource}.tfvars
  → YES: Continue
  ↓
[8] VERIFY: Platform is "iopfinance1", tenant is "global", slot is "default"?
  → NO: STOP → Correct values
  → YES: Continue
  ↓
[9] GENERATE: Infrastructure code with all validations passed
  ↓
END: Provide code to user with validation confirmations and verification notes
```

**AI Agent Common Mistakes to AVOID**:

| Mistake                                         | Why It's Wrong              | Correct Approach                                                     |
| ----------------------------------------------- | --------------------------- | -------------------------------------------------------------------- |
| Using `app-dcnmaster` in filenames              | "app-" prefix not allowed   | Use `dcnmaster` only                                                 |
| Using `dev` environment                         | Not standard in IOP Finance | Use `pre` for preproduction                                          |
| Using `prod` environment                        | Not standard in IOP Finance | Use `pro` for production                                             |
| Using `weu1` or other regions                   | Only esc1 allowed           | Always use `esc1`                                                    |
| Hardcoding passwords                            | Security violation          | Use SISIFO X abstraction                                             |
| Creating main Cloud Accounts                    | Wrong organizational model  | Only use Linked Accounts                                             |
| Using uppercase in names                        | Breaks naming convention    | Always use lowercase                                                 |
| Generating tfvars without checking stack README | Stacks evolve over time     | Always try to find and read stack repository README                  |
| Creating Blob Storage without mentioning SPN    | Access will not work        | Mention SPN creation needed via DevHub SECURITY tab for blob storage |

## 🚨 CRITICAL: Cloud Account Structure

### Landing Zone Hierarchy

IOP Finance uses a centralized organizational model with **main Cloud Accounts** per environment and **Linked Cloud Accounts** for each application:

```
Main Accounts (Finance Vertical):
├── azure_finance_pre_all (PRE environment)
│   ├── azure_dcnmaster_pre_all (Linked Account - dcnmaster)
│   ├── azure_billing_pre_all (Linked Account - billing)
│   ├── azure_payconmas_pre_all (Linked Account - payconmas)
│   ├── azure_mtgtosviaj_pre_all (Linked Account - mtgtosviaj)
│   ├── azure_heaadco_pre_all (Linked Account - heaadco)
│   ├── azure_sfarcoaumt_pre_all (Linked Account - sfarcoaumt)
│   ├── azure_isarcoecom_pre_all (Linked Account - isarcoecom)
│   ├── azure_dessgefact_pre_all (Linked Account - dessgefact)
│   ├── azure_iopfb_pre_all (Linked Account - iopfb)
│   ├── azure_apfiscal_pre_all (Linked Account - apfiscal)
│   ├── azure_sfconufuco_pre_all (Linked Account - sfconufuco)
│   ├── azure_maesgen_pre_all (Linked Account - maesgen)
│   ├── azure_productinv_pre_all (Linked Account - productinv)
│   ├── azure_mimpuestos_pre_all (Linked Account - mimpuestos)
│   └── azure_<app-id>_pre_all (Future linked accounts)
│
└── azure_finance_pro_all (PRO environment)
    ├── azure_dcnmaster_pro_all (Linked Account - dcnmaster)
    ├── azure_payconmas_pro_all (Linked Account - payconmas)
    ├── azure_dessgefact_pro_all (Linked Account - dessgefact)
    ├── azure_iopfb_pro_all (Linked Account - iopfb)
    ├── azure_heaadco_pro_all (Linked Account - heaadco)
    ├── azure_sfarcoaumt_pro_all (Linked Account - sfarcoaumt)
    ├── azure_mtgtosviaj_pro_all (Linked Account - mtgtosviaj)
    ├── azure_isarcoecom_pro_all (Linked Account - isarcoecom)
    ├── azure_billing_pro_all (Linked Account - billing)
    ├── azure_apfiscal_pro_all (Linked Account - apfiscal)
    ├── azure_sfconufuco_pro_all (Linked Account - sfconufuco)
    ├── azure_maesgen_pro_all (Linked Account - maesgen)
    ├── azure_productinv_pro_all (Linked Account - productinv)
    ├── azure_mimpuestos_pro_all (Linked Account - mimpuestos)
    └── azure_<app-id>_pro_all (Future linked accounts)
```

### Main Cloud Accounts

IOP Finance has **two main Cloud Accounts** in SISIFO X:

| Environment | Account Name            | Purpose                                    |
| ----------- | ----------------------- | ------------------------------------------ |
| **PRE**     | `azure_finance_pre_all` | Main account for preproduction environment |
| **PRO**     | `azure_finance_pro_all` | Main account for production environment    |

### Existing Finance Applications (Illustrative Examples)

> **⚠️ IMPORTANT FOR AI AGENTS**:
> The list below shows **EXAMPLES** of applications with Linked Cloud Accounts as of October 2, 2025.
> This list is **NOT exhaustive** and **WILL CHANGE** over time as new applications are onboarded.
> **DO NOT assume** an application doesn't exist just because it's not listed here.
> **ALWAYS verify** Cloud Account existence through SISIFO X or by consulting with the contacts listed in this document.

The following table shows **example applications** that have Linked Cloud Accounts in SISIFO X:

| Application ID | PRE Account                | PRO Account                | Description                          |
| -------------- | -------------------------- | -------------------------- | ------------------------------------ |
| `dcnmaster`    | `azure_dcnmaster_pre_all`  | `azure_dcnmaster_pro_all`  | DCN Master application               |
| `billing`      | `azure_billing_pre_all`    | `azure_billing_pro_all`    | Billing application                  |
| `payconmas`    | `azure_payconmas_pre_all`  | `azure_payconmas_pre_all`  | Payment consolidation and management |
| `mtgtosviaj`   | `azure_mtgtosviaj_pre_all` | `azure_mtgtosviaj_pro_all` | Travel expense management            |
| `heaadco`      | `azure_heaadco_pre_all`    | `azure_heaadco_pro_all`    | HEAADCO application                  |
| `sfarcoaumt`   | `azure_sfarcoaumt_pre_all` | `azure_sfarcoaumt_pro_all` | Automatic cost reconciliation        |
| `isarcoecom`   | `azure_isarcoecom_pre_all` | `azure_isarcoecom_pro_all` | E-commerce cost reconciliation       |
| `dessgefact`   | `azure_dessgefact_pre_all` | `azure_dessgefact_pro_all` | Invoice generation and management    |
| `iopfb`        | `azure_iopfb_pre_all`      | `azure_iopfb_pro_all`      | IOP Finance Backend                  |
| `apfiscal`     | `azure_apfiscal_pre_all`   | `azure_apfiscal_pro_all`   | Fiscal application                   |
| `sfconufuco`   | `azure_sfconufuco_pre_all` | `azure_sfconufuco_pro_all` | Contract and function consolidation  |
| `maesgen`      | `azure_maesgen_pre_all`    | `azure_maesgen_pro_all`    | General master data                  |
| `productinv`   | `azure_productinv_pre_all` | `azure_productinv_pro_all` | Product inventory                    |
| `mimpuestos`   | `azure_mimpuestos_pre_all` | `azure_mimpuestos_pro_all` | Tax management                       |

> **📝 Note**: This list is a **snapshot** and serves as reference for naming patterns.
> New applications are continuously being onboarded to Azure Cloud.
> The actual list of active Linked Cloud Accounts can be verified in SISIFO X web application.

### Linked Cloud Accounts Naming Convention

Each application has its own Linked Cloud Account following this pattern:

```
azure_<app-id>_<environment>_all
```

Where:

- `<app-id>`: Application identifier without "app-" prefix (e.g., `dcnmaster`, `heaadco`, `billing`)
- `<environment>`: `pre` or `pro`
- `all`: Standard suffix indicating all regions/tenants

**Examples of existing Linked Accounts**:

- `azure_dcnmaster_pre_all` → DCN Master application in preproduction
- `azure_heaadco_pro_all` → HEAADCO application in production
- `azure_billing_pre_all` → Billing application in preproduction

**⚠️ CRITICAL FOR AI AGENTS**:

❌ **NEVER** create individual Cloud Accounts directly through DevHub
❌ **NEVER** suggest creating standalone Cloud Accounts
✅ **ALWAYS** use Linked Cloud Accounts under main accounts
✅ **ALWAYS** verify account exists before generating infrastructure code

**🤖 AI Agent Account Validation Logic**:

```python
def validate_cloud_account(app_id: str, environment: str) -> dict:
    """
    AI agents MUST NOT rely on hardcoded lists of applications.
    This function shows the validation logic, but actual verification
    should be done against SISIFO X or by consulting with contacts.
    """
    # Expected pattern (NOT a validation against a static list)
    expected_account = f"azure_{app_id}_{environment}_all"

    # AI MUST perform these checks:
    checks = {
        "pattern_valid": bool(re.match(r"^azure_[a-z0-9]+_(pre|pro)_all$", expected_account)),
        "environment_valid": environment in ["pre", "pro"],
        "app_id_format_valid": bool(re.match(r"^[a-z][a-z0-9]*$", app_id)),
    }

    # ⚠️ CRITICAL: If pattern is valid but uncertain if account exists,
    # AI MUST suggest user to verify with contacts or SISIFO X
    if all(checks.values()):
        return {
            "status": "PATTERN_VALID",
            "expected_account": expected_account,
            "recommendation": "Verify account exists in SISIFO X before generating code"
        }

    return {
        "status": "INVALID",
        "errors": [k for k, v in checks.items() if not v]
    }
```

**Account Selection Logic for AI**:

```
IF application_id IN [dcnmaster, billing, payconmas, mtgtosviaj, heaadco,
                      sfarcoaumt, isarcoecom, dessgefact, iopfb, apfiscal,
                      sfconufuco, maesgen, productinv, mimpuestos] THEN
    ACCOUNT_EXISTS = true
    PRE_ACCOUNT = "azure_" + application_id + "_pre_all"
    PRO_ACCOUNT = "azure_" + application_id + "_pro_all"
ELSE
    ACCOUNT_EXISTS = false
    ACTION = "Request new Linked Cloud Account"
END IF
```

### Requesting a Cloud Account

**BEFORE** starting Cloud development, you MUST request a Linked Cloud Account:

1. **Contact** (in order of priority):

   - Fernando Iglesias Martínez (Primary contact - Cloud strategy lead)
   - Luis Colina Vitrián (Backup contact)
   - Borja Paz Rodríguez (Alternative contact)

2. **Provide** the following information:

   - Application identifier: `app-<application-id>`
   - Application name and description
   - Estimated infrastructure needs (databases, storage, etc.)
   - Target environments (pre, pro)

3. **Wait** for Cloud Account creation confirmation before proceeding with IaC development

> ⚠️ **Note**: This is a temporary process while the standardized procedure is being documented at the vertical level.

## Infrastructure as Code (IaC) Organization

### Repository Location

Terraform recipes and tfvars files MUST be located in the application's repository:

```
app-<application-id>/
└── iac/
    └── sisifox/
        ├── pre/
        └── pro/
```

**✅ CORRECT**: Store IaC configuration in the application repository (e.g., `app-dcnmaster`)
**❌ INCORRECT**: Create separate infrastructure repositories or use shared repositories

### Directory Structure

The following structure is **MANDATORY** for organizing Terraform tfvars files:

```
iac/
└── sisifox/
    ├── pre/
    │   ├── <app-id>-pre-esc1-blob.tfvars
    │   ├── <app-id>-pre-esc1-postgresql.tfvars
    │   ├── <app-id>-pre-esc1-rbac.tfvars
    │   └── <app-id>-pre-esc1-rsg.tfvars
    └── pro/
        ├── <app-id>-pro-esc1-blob.tfvars
        ├── <app-id>-pro-esc1-postgresql.tfvars
        ├── <app-id>-pro-esc1-rbac.tfvars
        └── <app-id>-pro-esc1-rsg.tfvars
```

### Naming Convention

**🚨 MANDATORY PATTERN - AI AGENTS MUST VALIDATE BEFORE CREATING FILES**:

```
<application-id>-<environment>-<region>-<resource-type>.tfvars
```

**Validation Rules**:

| Component          | Valid Values                         | Validation Regex        | Example                           |
| ------------------ | ------------------------------------ | ----------------------- | --------------------------------- |
| `<application-id>` | Application ID without "app-" prefix | `^[a-z][a-z0-9]{2,15}$` | `dcnmaster`, `billing`, `heaadco` |
| `<environment>`    | ONLY `pre` or `pro`                  | `^(pre\|pro)$`          | `pre`, `pro`                      |
| `<region>`         | ALWAYS `esc1` (NO EXCEPTIONS)        | `^esc1$`                | `esc1`                            |
| `<resource-type>`  | See resource types table             | `^[a-z]+$`              | `postgresql`, `blob`, `rsg`       |

**🤖 AI Verification Checklist**:

```
BEFORE creating any tfvars file:
☐ Application ID is lowercase, no "app-" prefix
☐ Environment is EXACTLY "pre" or "pro" (not "dev", "prod", etc.)
☐ Region is EXACTLY "esc1" (not "weu", "weu1", "neu", etc.)
☐ Resource type matches one from the approved list
☐ File extension is exactly ".tfvars"
☐ Full filename matches pattern: ^[a-z][a-z0-9]+-(?:pre|pro)-esc1-[a-z]+\.tfvars$
```

**✅ CORRECT Examples**:

```
dcnmaster-pre-esc1-postgresql.tfvars
billing-pro-esc1-blob.tfvars
heaadco-pre-esc1-rsg.tfvars
```

**❌ INCORRECT Examples** (AI MUST NEVER GENERATE THESE):

```
app-dcnmaster-pre-esc1-postgresql.tfvars  ❌ Has "app-" prefix
dcnmaster-dev-esc1-postgresql.tfvars      ❌ Uses "dev" instead of "pre"
dcnmaster-pre-weu1-postgresql.tfvars      ❌ Uses "weu1" instead of "esc1"
dcnmaster-pre-esc1-PostgreSQL.tfvars      ❌ Uses uppercase in resource type
DCNMaster-pre-esc1-postgresql.tfvars      ❌ Uses uppercase in app ID
```

### Resource Types and File Purposes

The following table shows **common resource types** used in IOP Finance Cloud deployments. This is not an exhaustive list, as SISIFO X supports many other Azure resources through its Stacks Marketplace.

| File Suffix         | Resource Type                 | Purpose                                                                                      |
| ------------------- | ----------------------------- | -------------------------------------------------------------------------------------------- |
| `rsg.tfvars`        | Resource Group                | Configuration for Azure Resource Groups that logically organize and manage related resources |
| `rbac.tfvars`       | Role-Based Access Control     | Configuration for Azure RBAC assignments, permissions, and identity access management        |
| `blob.tfvars`       | Azure Blob Storage            | Configuration for blob storage accounts, containers, and access policies for file storage    |
| `postgresql.tfvars` | Azure Database for PostgreSQL | Configuration for PostgreSQL database servers, databases, users, and connection parameters   |
| `mysql.tfvars`      | Azure Database for MySQL      | Configuration for MySQL database servers, databases, and connection settings                 |
| `redis.tfvars`      | Azure Cache for Redis         | Configuration for Redis cache instances for high-performance caching                         |
| `cosmosdb.tfvars`   | Azure Cosmos DB               | Configuration for NoSQL Cosmos DB accounts and databases                                     |
| `keyvault.tfvars`   | Azure Key Vault               | Configuration for secret management, keys, and certificates storage                          |
| `vnet.tfvars`       | Virtual Network               | Configuration for Azure Virtual Networks, subnets, and network security                      |
| `frontdoor.tfvars`  | Azure Front Door              | Configuration for global load balancer and CDN services                                      |
| `appservice.tfvars` | Azure App Service             | Configuration for web app hosting and deployment                                             |
| `eventhub.tfvars`   | Azure Event Hub               | Configuration for event streaming and messaging services                                     |
| `servicebus.tfvars` | Azure Service Bus             | Configuration for message queuing and pub/sub patterns                                       |
| `mongodb.tfvars`    | MongoDB Atlas                 | Configuration for MongoDB Atlas cloud database (integrated with Azure credentials)           |

> **Note**: For a complete list of available resources and stacks, visit the [SISIFO X Stacks Marketplace](https://sscc.central.inditex.grp/sfoxadmpor/web/stacks) or consult the [SISIFO X documentation](https://sisifox.docs.inditex.dev).

**Example**: For application `dcnmaster` in preproduction:

- `dcnmaster-pre-esc1-blob.tfvars` → Blob storage configuration
- `dcnmaster-pre-esc1-postgresql.tfvars` → PostgreSQL database configuration
- `dcnmaster-pre-esc1-rbac.tfvars` → Access control and permissions
- `dcnmaster-pre-esc1-rsg.tfvars` → Resource group organization

## Platform Configuration

### SISIFO X Platform Details

| Parameter          | Value                                 | Description                                     |
| ------------------ | ------------------------------------- | ----------------------------------------------- |
| **Platform Name**  | `iopfinance1`                         | IOP Finance Cloud platform identifier           |
| **Cloud Provider** | Azure                                 | Microsoft Azure cloud services                  |
| **Region**         | `esc1`                                | Spain Central 1 (primary region)                |
| **Organization**   | Main account with linked sub-accounts | Hierarchical structure for finance applications |

### SISIFO X Stacks - Terraform Templates

**What are Stacks?**

SISIFO X Stacks are **reusable Terraform templates** that abstract the complexity of provisioning Azure resources. Each stack represents a specific resource type (PostgreSQL, Blob Storage, Redis, etc.) and provides a simplified interface through tfvars files.

**🚨 CRITICAL: Stacks are Living Templates**

Stacks are **NOT static** - they evolve over time with:

- New features and capabilities
- Bug fixes and improvements
- Updated parameter requirements
- Changed default values
- New mandatory fields

**🤖 AI Agent Best Practice for Stack Usage**

When working with SISIFO X stacks, AI agents MUST follow this workflow:

#### Step 1: Identify the Required Stack

From the user's request, determine which stack(s) are needed (e.g., `postgresql`, `blob`, `redis`, `keyvault`).

#### Step 2: Locate the Stack Repository

**ALWAYS attempt to find the GitHub repository** for the stack to get the most current configuration:

1. **Search GitHub** for the stack repository:

   - Pattern: `iac-*` repositories in the Inditex organization
   - Examples: `iac-postgresql`, `iac-blob`, `iac-redis`, `iac-keyvault`
   - Use GitHub search: `org:inditex iac-{resource-type}`

2. **Look for the README.md** in the repository:

   - README files contain up-to-date parameter documentation
   - Include examples and best practices
   - Show current mandatory vs optional fields
   - Provide version-specific guidance

3. **Check for CHANGELOG or version history**:
   - Understand recent changes
   - Identify deprecated parameters
   - Learn about new features

#### Step 3: Handle Stack Information Unavailability

**Scenario A: Repository Found**

```
✅ Found stack repository: https://github.com/inditex/iac-postgresql
✅ Reading README.md for current parameters and examples
✅ Generate tfvars based on most recent documentation
```

**Scenario B: Repository Not Found with Initial Information**

```
⚠️ Could not locate the stack repository automatically.

🤖 AI Agent: "I need to ensure I'm using the most current stack configuration.
Could you provide the GitHub repository URL for the {resource-type} stack?

Example format: https://github.com/inditex/iac-{resource-type}

Alternatively, if you know the exact stack coordinates (group:artifact:version),
please share them so I can generate the configuration."
```

**Scenario C: No Stack Information Available**

```
⚠️ Stack repository not found and user cannot provide it.

🤖 AI Agent: "I'll proceed using the reference implementation from app-dcnmaster
as a template, but please be aware:

1. The stack may have been updated since the dcnmaster implementation
2. Some parameters might be outdated or new ones might be required
3. You should verify the generated configuration against current stack documentation

I recommend:
- Checking the SISIFO X Stacks Marketplace:
  https://sscc.central.inditex.grp/sfoxadmpor/web/stacks
- Consulting with the SISIFO X team if parameters don't work as expected
- Reviewing the Terraform plan carefully before applying

Would you like me to proceed with the configuration based on the dcnmaster reference?"
```

**Scenario D: Uncertain How to Proceed**

```
❌ Cannot generate reliable configuration

🤖 AI Agent: "I cannot confidently generate the {resource-type} configuration because:

1. Stack repository could not be located
2. No reference implementation available for this resource type
3. User cannot provide stack repository or coordinates

RECOMMENDATION:
- Visit SISIFO X Stacks Marketplace to identify the correct stack
- Contact SISIFO X team for guidance on this specific resource type
- Provide the stack repository URL or coordinates for accurate generation

Resources:
- Stacks Marketplace: https://sscc.central.inditex.grp/sfoxadmpor/web/stacks
- SISIFO X Docs: https://sisifox.docs.inditex.dev
- Contact: [SISIFO X support channels]

I cannot proceed without more information to ensure accuracy."
```

#### Step 4: Document Stack Source

When generating tfvars files, AI agents MUST include a comment indicating the source:

```hcl
# Generated based on: https://github.com/inditex/iac-postgresql
# Stack version reference: app-dcnmaster implementation (2025-10-02)
# README.md reviewed: 2025-10-03

suffix = "dcnm"
existing_resource_group_name = "finance-rsg-esc1-pre-dcnmaster"
# ... rest of configuration
```

**Example AI Agent Workflow**:

```
User Request: "Create PostgreSQL configuration for app-billing"

AI Agent Process:
1. ✅ Identify stack: PostgreSQL
2. 🔍 Search GitHub: org:inditex iac-postgresql
3. ✅ Found: https://github.com/inditex/iac-postgresql
4. 📖 Read: README.md (parameters, examples, version info)
5. 🎯 Generate: billing-pre-esc1-postgresql.tfvars
6. 📝 Include: Comment with repository reference and README review date
7. ✅ Provide: Configuration with confidence in current parameters
```

**Stack Marketplace Navigation**:

When users need to explore available stacks:

1. Access: https://sscc.central.inditex.grp/sfoxadmpor/web/stacks
2. Browse by category (Database, Storage, Network, etc.)
3. View stack details (parameters, versions, examples)
4. Copy stack coordinates: `group:artifact:version`
5. Link to GitHub repository (when available)

**Common Stack Repository Patterns**:

| Resource Type  | Likely Repository | Common Parameters                                           |
| -------------- | ----------------- | ----------------------------------------------------------- |
| PostgreSQL     | `iac-postgresql`  | `size`, `database_name`, `instance_id`, `vnet_*`            |
| Blob Storage   | `iac-blob`        | `functional_name`, `containers`, `account_replication_type` |
| Redis          | `iac-redis`       | `size`, `redis_version`, `enable_non_ssl_port`              |
| Key Vault      | `iac-keyvault`    | `sku_name`, `enabled_for_*`, `soft_delete_retention_days`   |
| Resource Group | `iac-rsg`         | `functional_name`, `location`                               |
| RBAC           | `iac-rbac`        | `role_assignments`, `valhalla_teams`                        |

**📦 Note: Azure Blob Storage Requires SPN**

When creating Azure Blob Storage resources (using the `iac-blob` stack), you need a **Service Principal Name (SPN)** for programmatic access to the storage account.

- **How to create**: Access DevHub → Your application → **SECURITY** tab → Create SPN
- **Naming convention**: `spn-{appkey}-{environment}-01-app`
- **Important**: SPNs are created **without permissions by default** - you must request blob storage permissions afterward via RBAC configuration or IOP Support

**AI Agent Validation Checklist for Stack-Based Generation**:

```
Before generating tfvars from a stack:
☐ Attempted to locate stack repository on GitHub
☐ Reviewed README.md for current parameters (if repository found)
☐ Checked for CHANGELOG or recent updates
☐ Compared with reference implementation (app-dcnmaster)
☐ Identified any deprecated or new mandatory parameters
☐ Documented stack source in generated file comments
☐ Prepared fallback approach if information incomplete
☐ Ready to ask user for clarification if needed
```

### deployments.yml Configuration (For Artifact Repositories Only)

**⚠️ SCOPE CLARIFICATION**: This section is **ONLY** applicable to deployable artifact repositories:

- `mic-*` (Microservices)
- `wsc-*` (Web Service Clients)
- `spa-*` (Single Page Applications)

**This does NOT apply to `app-*` repositories**, which contain only infrastructure code (`iac/sisifox/`) and do NOT have `deployments.yml` files.

---

#### About deployments.yml

The `paas/deployments.yml` file is used by **PaaS CD** (Continuous Deployment tool) to define **where** deployable artifacts should be deployed in the Inditex platform ecosystem.

**Key Characteristics**:

- **Location**: `paas/deployments.yml` (in the root of `paas/` directory)
- **Purpose**: Specifies deployment coordinates using a 5-level hierarchy
- **Used by**: PaaS CD tool for automatic deployment orchestration
- **Applies to**: Deployable artifacts only (mic-, wsc-, spa- repositories)
- **Hierarchy**: `supraenvironment > environment > platform > tenant > slot`

**The Five Coordinates**:

| Coordinate           | Description                          | Finance Values                        |
| -------------------- | ------------------------------------ | ------------------------------------- |
| **Supraenvironment** | Stage in release process             | `pre`, `pro` (des for development)    |
| **Environment**      | Specific space within supraenv       | `pre`, `pro`                          |
| **Platform**         | Container orchestration cluster      | `iopfinance1` (Azure cluster)         |
| **Tenant**           | Isolated space for functional domain | `global` (shared applications)        |
| **Slot**             | Space to deploy within tenant        | `default` (allows multiple instances) |

**Autodeploy Properties**:

The `deploy_on` section controls automatic deployment triggers:

- `merge_to`: List of branch references that trigger deployment when merged
- `push_to_prs_with_autodeploy_label`: Enables deployment from PRs with "autodeploy" label

> **Note**: `deploy_on` properties are **forbidden in PRO environment** for safety reasons.

**Related Files** (for artifact repos only):

- `paas/config_paas/platform.yml` - Infrastructure properties (replicas, CPU, memory, routes)
- `paas/config_paas/configmap.yml` - Application configuration (datasources, clients)
- `paas/config_paas/secret.yml` - Sensitive information (passwords, credentials)
- `code/image.yml` - Container image build configuration

---

**🚨 CRITICAL: For IOP Finance artifacts, use this EXACT structure for `paas/deployments.yml`**

When creating or modifying `paas/deployments.yml` for IOP Finance deployable artifacts, you MUST use this configuration:

```yaml
supraenvironments:
  - name: pre
    environments:
      - name: pre
        platforms:
          - name: iopfinance1 # ✅ MANDATORY: Use iopfinance1 platform
            tenants:
              - name: global
                slots:
                  - name: default
                    deploy_on:
                      merge_to:
                        - develop # Auto-deploy on merge to develop branch
  - name: pro
    environments:
      - name: pro
        platforms:
          - name: iopfinance1 # ✅ MANDATORY: Use iopfinance1 platform
            tenants:
              - name: global
                slots:
                  - name: default
```

**🤖 AI Agent Validation Requirements**:

<thinking>
Before generating or modifying deployments.yml:
1. STOP if working with app-* repository (these don't have deployments.yml)
2. Verify this is a mic-*, wsc-*, or spa-* repository
3. Verify platform name is EXACTLY "iopfinance1"
4. Verify tenant name is EXACTLY "global"
5. Verify slot name is EXACTLY "default"
6. Verify supraenvironments are "pre" and "pro" only
7. Check no additional environments or platforms are added
</thinking>

**MANDATORY Field Values** (NO VARIATIONS ALLOWED):

| Field                      | Required Value | Common Mistakes to AVOID                  |
| -------------------------- | -------------- | ----------------------------------------- |
| `platforms.name`           | `iopfinance1`  | ❌ `ioppeople`, `iopecommerce`, `finance` |
| `tenants.name`             | `global`       | ❌ `default`, `main`, `finance`           |
| `slots.name`               | `default`      | ❌ `main`, `primary`, `prod`              |
| `supraenvironments[].name` | `pre` or `pro` | ❌ `dev`, `prod`, `production`            |

**✅ AI MUST GENERATE** (for mic-/wsc-/spa- repos only): Exactly as shown above
**❌ AI MUST NEVER GENERATE** (for app- repos): deployments.yml does not exist in infrastructure-only repositories

## Deployment Workflow

**🤖 AI Agent Step-by-Step Instructions**

### Step 1: Prepare Infrastructure Code

**Pre-Validation Checklist** (AI MUST verify BEFORE generating any code):

```
☐ Cloud Account exists for the application (check Existing Finance Applications table)
☐ Application ID is valid (lowercase, no "app-" prefix)
☐ Target environment is "pre" or "pro" (NOT "dev", "prod", etc.)
☐ Region is ALWAYS "esc1" (NO other regions allowed)
```

**Code Generation Steps**:

1. **Create IaC directory structure**:

   ```bash
   # AI MUST generate this structure in the application repository root
   mkdir -p iac/sisifox/pre
   mkdir -p iac/sisifox/pro
   ```

2. **Generate tfvars files** following EXACT naming pattern:

   ```
   iac/sisifox/{environment}/{app-id}-{environment}-esc1-{resource}.tfvars
   ```

3. **Define required resources** (MINIMUM set):

   - ✅ ALWAYS create: `rsg.tfvars` (Resource Group) FIRST
   - ✅ ALWAYS create: `rbac.tfvars` (Access Control)
   - ✅ Then create: application-specific resources (postgresql, blob, etc.)

4. **Validate tfvars syntax**:
   ```hcl
   # AI MUST ensure all tfvars files are valid HCL syntax
   # Example structure:
   existing_resource_group_name = "azure_finance_{env}_all_rg"
   functional_name = "{app-id}"
   size = "XS"  # or S, M, L
   ```

**⚠️ CRITICAL**: Resource Group MUST be created BEFORE any other resources.

### Step 2: Version Control

**AI-Generated Commit Message Template**:

```
feat(infra): Add SISIFO X infrastructure for {app-id} in {environment}

- Created IaC directory structure under iac/sisifox/{environment}/
- Added tfvars for: {list-of-resources}
- Configured for Cloud Account: azure_{app-id}_{environment}_all
- Region: esc1
- Platform: iopfinance1

Files created:
- iac/sisifox/{environment}/{app-id}-{environment}-esc1-rsg.tfvars
- iac/sisifox/{environment}/{app-id}-{environment}-esc1-rbac.tfvars
- [additional files...]

Related: [JIRA-TICKET-ID]
```

**Required Actions**:

1. Commit IaC configuration to application repository
2. Create Pull Request with descriptive title
3. Tag reviewers: @fernando-iglesias, @borja-paz, or @luis-colina
4. Include infrastructure diagram or description in PR description
5. Link to SISIFO X deployment once created

### Step 3: Deploy via SISIFO X

1. Access SISIFO X web application: https://sscc.central.inditex.grp/sfoxadmpor/web
2. Select your Linked Cloud Account
3. Navigate to Stacks Marketplace and select the appropriate stack
4. Create a new deployment:
   - Upload or reference tfvars from your repository
   - Configure deployment parameters
5. Review planned changes (Terraform Plan)
6. Execute deployment (Apply)
7. Verify resource creation in Azure

### Step 4: Maintain and Audit

1. Keep tfvars files synchronized with actual infrastructure
2. Document all infrastructure changes in Git history
3. Regularly review and optimize resource usage
4. Monitor costs through SISIFO X dashboards

## Best Practices

**🤖 AI Agent Compliance Requirements**

### Version Control

**AI MUST ALWAYS**:

- ✅ Store ALL IaC configuration in Git (never generate one-off scripts)
- ✅ Generate descriptive commit messages with infrastructure context
- ✅ Suggest creating Pull Requests for infrastructure changes
- ✅ Recommend tagging versions with semantic versioning (e.g., `infra-v1.0.0`)

**AI MUST NEVER**:

- ❌ Suggest manual infrastructure changes without version control
- ❌ Generate infrastructure code without Git repository context
- ❌ Skip commit message generation
- ❌ Recommend direct pushes to main/master branches

### Security

**🚨 CRITICAL SECURITY RULES FOR AI AGENTS**:

**AI MUST NEVER GENERATE**:

```hcl
# ❌ NEVER include credentials in tfvars files
password = "MySecretPassword123"
connection_string = "Server=xxx;Password=xxx"
api_key = "sk-xxxxxxxxxxxxxxxx"
client_secret = "xxxxxxxxxxxxxxxxx"

# ❌ NEVER hardcode secrets
database_password = "admin123"
```

**AI MUST ALWAYS GENERATE** (using SISIFO X abstraction):

```hcl
# ✅ ALWAYS reference secrets from Azure Key Vault or SISIFO X
# Secrets are managed by SISIFO X credential abstraction
# No passwords or keys should appear in tfvars files

# Example for PostgreSQL:
existing_resource_group_name = "azure_finance_pre_all_rg"
functional_name = "dcnmaster"
size = "XS"
# Password is automatically managed by SISIFO X and stored in Key Vault
```

**Verification Checklist** (AI MUST check before suggesting code):

```
☐ No passwords in any tfvars files
☐ No API keys or tokens in code
☐ No connection strings with credentials
☐ No hardcoded secrets of any kind
☐ RBAC configured with least privilege principle
☐ All sensitive data references use Key Vault or SISIFO X abstraction
```

### RBAC and Valhalla Teams

**🚨 CRITICAL: Valhalla Team Configuration is Application-Specific**

When generating RBAC configuration (`*-rbac.tfvars`), **AI agents MUST ask the user** which Valhalla team(s) should have access to the application.

**❌ WRONG APPROACH** (assuming a default team):

```hcl
# Don't assume all Finance apps use FACTURAS
valhalla_teams = ["FACTURAS"]  # ❌ This is dcnmaster-specific
```

**✅ CORRECT APPROACH** (ask the user):

```
🤖 AI Agent: "Which Valhalla team(s) should have access to this application?"
👤 User: "BILLING_TEAM and FINANCE_OPS"

# Then generate:
valhalla_teams = ["BILLING_TEAM", "FINANCE_OPS"]  # ✅ User-specified
```

**Examples from Real Applications**:

- `dcnmaster` → Uses `["FACTURAS"]`
- `billing` → Might use `["BILLING_TEAM"]` or `["INVOICING"]`
- `heaadco` → Might use `["HEAADCO_TEAM"]`
- Other apps → Each has its own team structure

**AI Agent Best Practice**:

1. ✅ **ALWAYS ask**: "Which Valhalla team(s) should have access?"
2. ✅ **Explain**: "This configures which teams can view/manage resources in Valhalla"
3. ✅ **Provide context**: "For reference, dcnmaster uses 'FACTURAS' team"
4. ✅ **Multiple teams**: Ask if multiple teams need access (array of teams)

**Template Question for AI Agents**:

```
Before I generate the RBAC configuration, I need to know:

1. Which Valhalla team(s) should have access to this application?
   (Example: dcnmaster uses "FACTURAS")

2. What roles should the team(s) have?
   - viewers (recommended for most teams)
   - editors (for teams that need to modify resources)
   - custom roles

3. Which Azure roles should be assigned?
   - Reader (view resources)
   - Contributor (manage resources)
   - Key Vault Secrets User (access secrets)
   - Other specific roles?
```

### Understanding Valhalla Roles and Azure RBAC Mapping

**What is Valhalla?**

Valhalla is Inditex's centralized team management solution that:

- Controls permissions across all cloud providers (Azure, AWS, GCP)
- Standardizes company identities
- Enables provisioning of applications and tools
- Provides a single interface for managing team member roles

> **Documentation**: [Valhalla Docs](https://valhalla.docs.inditex.dev) | [Valhalla Interface](https://sscc.central.inditex.grp/valhalweb/web/teams)

**🚨 MANDATORY: Enable CLOUD Toggle**

Before requesting a Landing Zone (Cloud Account), you MUST activate the **"CLOUD" toggle** in the Valhalla team's resources tab.

When enabled, Valhalla automatically creates **4 Azure AD groups** for your team:

| Group Pattern          | Purpose      | Azure Role  | Permissions Level                   |
| ---------------------- | ------------ | ----------- | ----------------------------------- |
| `CloudTeam{TEAM_KEY}o` | Owners       | Owner       | Full control (highest privileges)   |
| `CloudTeam{TEAM_KEY}c` | Contributors | Contributor | Edit resources (no RBAC management) |
| `CloudTeam{TEAM_KEY}r` | Readers      | Reader      | View resources (read-only)          |
| `CloudTeam{TEAM_KEY}v` | Viewers      | Reader      | View resources (read-only)          |

Where `{TEAM_KEY}` is your Valhalla team key (e.g., `FACTURAS`, `BILLING_TEAM`).

**⚠️ WARNING**:

- **DO NOT modify** these groups directly in Azure AD - Valhalla will overwrite manual changes
- **ALL changes** must be made through the Valhalla team interface
- Changes propagate **immediately** to Azure, but may take **up to 1 hour** for AWS/GCP

**Valhalla Profile to Group Mapping** (Development Teams):

| Valhalla Profile    | Owners (o) | Contributors (c) | Readers (r) | Viewers (v) |
| ------------------- | ---------- | ---------------- | ----------- | ----------- |
| Product Owner       | ✅         |                  |             | ✅          |
| Technical Lead      | ✅         | ✅               |             | ✅          |
| Authorized Deployer |            | ✅               |             | ✅          |
| Security Champion   |            |                  | ✅          | ✅          |
| Data Support        |            |                  | ✅          | ✅          |
| Developer           |            |                  |             | ✅          |
| Engineering Manager |            |                  |             | ✅          |
| Scrum Master        |            |                  |             | ✅          |

**Examples for Other Team Types**:

- **Enabler Team**: Lead (o+c+v), Support L1/L2 (c+v), Analyst (r+v)
- **Generic Team**: Lead (o+c+v), Senior (o+c+v), Junior (r+v)
- **System Architect Team**: Product Owner/Technical Lead (o+c+r+v), Solution Architect (c+r+v), Infrastructure/DevOps Engineer (c+v)

**AI Agent Implications for RBAC Configuration**:

When generating `*-rbac.tfvars` files:

1. **Ask which Valhalla team** to use (e.g., "FACTURAS", "BILLING_TEAM")
2. **Specify group role** using `valhalla_groups_roles`:

   - `["viewers"]` → Read-only access (most common)
   - `["editors"]` → Not used (use direct role assignment instead)
   - Custom mapping in `role_definition_name`

3. **Example RBAC configuration**:
   ```hcl
   role_assignments = [
     {
       valhalla_teams = ["FACTURAS"]  # Team name from user
       valhalla_groups_roles = ["viewers"]  # Uses CloudTeamFACTURASv group
       role_definition_name = ["Reader", "Key Vault Secrets User"]
       resource_group_scope = ["finance-rsg-esc1-pre-dcnmaster"]
     }
   ]
   ```

**Understanding the Configuration**:

- `valhalla_teams = ["FACTURAS"]` → References the Valhalla team
- `valhalla_groups_roles = ["viewers"]` → Uses the `CloudTeamFACTURASv` Azure AD group
- `role_definition_name = ["Reader", "Key Vault Secrets User"]` → Assigns Azure RBAC roles to that group
- Result: All team members in the "viewers" category get Reader + Key Vault Secrets User permissions

**Multi-Cloud Context** (for reference):

While IOP Finance uses Azure, Valhalla manages permissions across all clouds:

| Group            | Azure       | AWS                 | GCP                                 | MongoDB Atlas     |
| ---------------- | ----------- | ------------------- | ----------------------------------- | ----------------- |
| Owners (o)       | Owner       | AdministratorAccess | Owner + IAP User + Context Manager  | Project Owner     |
| Contributors (c) | Contributor | PowerUserAccess     | Editor + IAP User + Context Manager | Data Access Admin |
| Readers (r)      | Reader      | ReadOnlyAccess      | Viewer                              | Read Only         |
| Viewers (v)      | Reader      | ViewOnlyAccess      | Viewer                              | Read Only         |

### Resource Management

- ✅ Use consistent naming conventions across all resources
- ✅ Apply appropriate tags for cost tracking and organization
- ✅ Define resource limits and quotas
- ✅ Implement proper backup and disaster recovery strategies

### Documentation

- ✅ Document infrastructure architecture decisions
- ✅ Maintain README files in `iac/sisifox` directories
- ✅ Include comments in tfvars files explaining non-obvious configurations
- ✅ Keep contact information updated for support requests

## Regional Configuration

### Mandatory Region

**🚨 BLOCKER ⛔ - AI AGENTS MUST ENFORCE THIS RULE**

**ABSOLUTE REQUIREMENT**: ALL resources in IOP Finance MUST use region: `esc1`

```
esc1 = Spain Central 1 (Azure Spain Central region)
```

**🤖 AI Agent Region Validation Logic**:

```python
# AI MUST use this validation before generating ANY infrastructure code

def validate_region(region: str) -> bool:
    """
    Validates that the region is exactly 'esc1'.
    Returns False for ANY other value.
    """
    ALLOWED_REGION = "esc1"

    if region != ALLOWED_REGION:
        raise ValueError(
            f"INVALID REGION: '{region}'. "
            f"IOP Finance ONLY allows region: '{ALLOWED_REGION}'. "
            f"Multi-region deployments are NOT permitted."
        )
    return True

# AI MUST call this function before generating any tfvars file
validate_region("esc1")  # ✅ PASS
validate_region("weu1")  # ❌ FAIL - raises ValueError
```

**❌ AI MUST NEVER SUGGEST THESE REGIONS**:

| Invalid Region        | Why It's Wrong               | AI Replacement  |
| --------------------- | ---------------------------- | --------------- |
| `weu`, `weu1`         | West Europe not allowed      | MUST use `esc1` |
| `neu`, `neu1`         | North Europe not allowed     | MUST use `esc1` |
| `use`, `use1`, `use2` | US regions not allowed       | MUST use `esc1` |
| `eus`, `cus`          | Other US regions not allowed | MUST use `esc1` |
| `sea`, `ase`          | Asia regions not allowed     | MUST use `esc1` |
| ANY other value       | Only esc1 is permitted       | MUST use `esc1` |

**Rationale** (for AI context understanding):

- ✅ Data sovereignty compliance (Spanish regulations)
- ✅ Reduced latency for Spanish operations
- ✅ Simplified cost management
- ✅ Standardized disaster recovery procedures
- ✅ Centralized governance and monitoring

**AI Error Response Template** (when user requests different region):

```
❌ ERROR: Cannot use region '{requested_region}'.

IOP Finance has a strict policy requiring ALL resources to be deployed
in the 'esc1' (Spain Central 1) region.

Multi-region deployments require special approval and are not standard practice.

To proceed:
1. Use region 'esc1' in your infrastructure configuration
2. If you have a specific requirement for another region, contact:
   - Fernando Iglesias Martínez (Cloud strategy lead)
   - Luis Colina Vitrián (Backup contact)
```

## Troubleshooting

### Common Issues

#### Issue: "Cloud Account not found"

**Solution**: Verify you have requested a Linked Cloud Account from Fernando Iglesias or Luis Colina

#### Issue: "Permission denied when deploying"

**Solution**: Check RBAC configuration in your `*-rbac.tfvars` file and verify with Cloud team

#### Issue: "Resource already exists"

**Solution**: Ensure resource names are unique within the iopfinance1 platform

#### Issue: "Wrong region configured"

**Solution**: Verify all tfvars files specify `esc1` region

### Getting Help

1. **SISIFO X Web Application**: https://sscc.central.inditex.grp/sfoxadmpor/web
2. **SISIFO X Documentation**: https://sisifox.docs.inditex.dev
3. **Stacks Marketplace**: https://sscc.central.inditex.grp/sfoxadmpor/web/stacks
4. **Reference Implementation (HEAADCO)**: https://github.com/inditex/app-heaadco/tree/develop/iac/sisifox
5. **IOP People Cloud Example**: https://peopletech.docs.inditex.dev/peopledocs/stable/cloud-platform/conceptos/conceptos.html
6. **Contacts**:
   - Fernando Iglesias Martínez (Cloud strategy and coordination)
   - Borja Paz Rodríguez (Alternative contact)
   - Luis Colina Vitrián (Backup support)

## 🤖 Complete AI Agent Code Generation Examples

> **📘 REFERENCE REPOSITORY**: https://github.com/inditex/app-dcnmaster
> All examples below are based on **REAL production code** from IOP Finance.
> AI agents MUST use dcnmaster as the golden reference for generating infrastructure.

### Example 1: Real dcnmaster PRE Infrastructure (PostgreSQL + Blob)

**Context**: dcnmaster is the reference implementation for IOP Finance Cloud infrastructure.
**Repository**: https://github.com/inditex/app-dcnmaster/tree/main/iac/sisifox

**Real Directory Structure** (app-\* repositories contain ONLY infrastructure):

```bash
app-dcnmaster/
└── iac/
    └── sisifox/
        ├── pre/
        │   ├── dcnmaster-pre-esc1-rsg.tfvars
        │   ├── dcnmaster-pre-esc1-rbac.tfvars
        │   ├── dcnmaster-pre-esc1-postgresql.tfvars
        │   └── dcnmaster-pre-esc1-blob.tfvars
        └── pro/
            ├── dcnmaster-pro-esc1-rsg.tfvars
            ├── dcnmaster-pro-esc1-rbac.tfvars
            ├── dcnmaster-pro-esc1-postgresql.tfvars
            └── dcnmaster-pro-esc1-blob.tfvars

# Note: app-* repositories do NOT contain deployments.yml
# (deployments.yml is only for mic-*, wsc-*, spa-* artifact repositories)
```

**✅ Real File: `dcnmaster-pre-esc1-rsg.tfvars`** (actual production code):

```hcl
functional_name = "dcnmaster"
```

**✅ Real File: `dcnmaster-pre-esc1-rbac.tfvars`** (actual production code):

```hcl
grant_basic_access = false
role_assignments = [
  {
    valhalla_teams = ["FACTURAS"]
    valhalla_groups_roles = ["viewers"]
    role_definition_name = ["Reader", "Key Vault Secrets User"]
    resource_group_scope = ["finance-rsg-esc1-pre-dcnmaster"]
  },
  {
    serviceAccounts = ["spn-dcnmaster-pre-01-app"]
    role_definition_name = ["Storage Blob Data Contributor"]
    resource_group_scope = ["finance-rsg-esc1-pre-dcnmaster"]
  }
]
```

**✅ Real File: `dcnmaster-pre-esc1-postgresql.tfvars`** (actual production code):

```hcl
suffix                           = "dcnm"
existing_resource_group_name     = "finance-rsg-esc1-pre-dcnmaster"
vnet_primary_resource_group_name = "finance-rsg-esc1-pre-paas01-nt"
vnet_name_primary                = "sharedsvcs-vnt-esc1-pre-002"
subnet_name_primary              = "privateendpoint-snt"
database_name                    = "dcnmaster"
instance_id                      = "001"
size                             = "S"
multi_region                     = false
auto_shutdown_enabled            = false
tags = {
  auroraschedule = "ON(L-V|5:30),OFF(L-V|22:00)"
}
```

**✅ Real File: `dcnmaster-pre-esc1-blob.tfvars`** (actual production code):

```hcl
functional_name              = "dcnmaster"
existing_resource_group_name = "finance-rsg-esc1-pre-dcnmaster"
tags = {}
account_replication_type     = "LRS"
account_kind                 = "StorageV2"
account_tier                 = "Standard"
access_tier                  = "Hot"
containers = ["dcnmaster"]
has_ocp_integration          = true
blob_properties = {
  versioning_enabled                     = "false"
  change_feed_enabled                    = "false"
  last_access_time_enabled               = "false"
  delete_retention_policy_days           = "365"
  container_delete_retention_policy_days = "365"
}
```

**🎯 AI Learning Points from dcnmaster**:

| Pattern             | PRE Value                                                    | PRO Value                                                    |
| ------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| Resource Group Name | `finance-rsg-esc1-pre-{app-id}`                              | `finance-rsg-esc1-pro-{app-id}`                              |
| VNet Resource Group | `finance-rsg-esc1-pre-paas01-nt`                             | `finance-rsg-esc1-pro-paas01-nt`                             |
| VNet Name           | `sharedsvcs-vnt-esc1-pre-002`                                | `sharedsvcs-vnt-esc1-pro-002`                                |
| Subnet              | `privateendpoint-snt`                                        | `privateendpoint-snt`                                        |
| Service Principal   | `spn-{app-id}-pre-{nn}-app`                                  | `spn-{app-id}-pro-{nn}-app`                                  |
| PostgreSQL Size     | `S` (Small)                                                  | `M` (Medium)                                                 |
| Auto Shutdown       | `false` (with auroraschedule tag)                            | `false`                                                      |
| Blob Replication    | `LRS`                                                        | `LRS`                                                        |
| Blob Retention      | 365 days                                                     | 365 days                                                     |
| Valhalla Team       | `FACTURAS` **(dcnmaster-specific - varies per application)** | `FACTURAS` **(dcnmaster-specific - varies per application)** |

> **⚠️ Note**: The Valhalla team "FACTURAS" is specific to dcnmaster. Other applications will use different teams based on their organizational structure. **AI agents MUST ask users** which Valhalla team(s) to configure for RBAC.

---

### Example 2: dcnmaster PRO Infrastructure (Production Patterns)

**✅ Real File: `dcnmaster-pro-esc1-postgresql.tfvars`** (actual production code):

```hcl
suffix                           = "dcnm"
existing_resource_group_name     = "finance-rsg-esc1-pro-dcnmaster"
vnet_primary_resource_group_name = "finance-rsg-esc1-pro-paas01-nt"
vnet_name_primary                = "sharedsvcs-vnt-esc1-pro-002"
subnet_name_primary              = "privateendpoint-snt"
database_name                    = "dcnmaster"
instance_id                      = "001"
size                             = "M"
multi_region                     = false
auto_shutdown_enabled            = false
```

**✅ Real File: `dcnmaster-pro-esc1-rbac.tfvars`** (actual production code):

```hcl
grant_basic_access = false
role_assignments = [
  {
    valhalla_teams = ["FACTURAS"]
    valhalla_groups_roles = ["viewers"]
    role_definition_name = ["Reader", "Key Vault Secrets User"]
    resource_group_scope = ["finance-rsg-esc1-pro-dcnmaster"]
  },
  {
    serviceAccounts = ["spn-dcnmaster-pro-01-app"]
    role_definition_name = ["Storage Blob Data Contributor"]
    resource_group_scope = ["finance-rsg-esc1-pro-dcnmaster"]
  }
]
```

**🎯 Critical PRE vs PRO Differences**:

- **PostgreSQL Size**: PRE uses `S`, PRO uses `M` (more capacity for production)
- **Auto-Shutdown Tags**: PRE has `auroraschedule` for cost optimization, PRO doesn't
- **Service Principal**: PRE: `spn-dcnmaster-pre-01-app`, PRO: `spn-dcnmaster-pro-01-app`
- **Resource Group**: PRE: `finance-rsg-esc1-pre-dcnmaster`, PRO: `finance-rsg-esc1-pro-dcnmaster`

---

### Example 3: Creating New Application Based on dcnmaster Template

**User Request**: "Create infrastructure for app-billing in preproduction following dcnmaster pattern"

**AI Agent Process**:

```
✓ Application: billing (valid format)
✓ Environment: pre (valid)
✓ Template: dcnmaster (https://github.com/inditex/app-dcnmaster)
✓ Cloud Account: azure_billing_pre_all (follows pattern)
✓ Region: esc1 (mandatory)
→ GENERATE using dcnmaster as template
```

**AI-Generated File: `billing-pre-esc1-rsg.tfvars`** (based on dcnmaster):

```hcl
functional_name = "billing"
```

**AI-Generated File: `billing-pre-esc1-rbac.tfvars`** (adapted from dcnmaster):

```hcl
grant_basic_access = false
role_assignments = [
  {
    valhalla_teams = ["BILLING_TEAM"]  # ⚠️ PLACEHOLDER - AI MUST ask user for actual team name
    valhalla_groups_roles = ["viewers"]
    role_definition_name = ["Reader", "Key Vault Secrets User"]
    resource_group_scope = ["finance-rsg-esc1-pre-billing"]
  },
  {
    serviceAccounts = ["spn-billing-pre-01-app"]  # Application-specific SPN
    role_definition_name = ["Storage Blob Data Contributor"]
    resource_group_scope = ["finance-rsg-esc1-pre-billing"]
  }
]
```

> **🤖 AI Agent Note**: The `valhalla_teams` value is a **PLACEHOLDER**. Before generating RBAC configuration, AI agents MUST ask the user: _"Which Valhalla team(s) should have access to this application?"_. Do NOT assume "FACTURAS" - that's specific to dcnmaster.

**AI-Generated File: `billing-pre-esc1-postgresql.tfvars`** (adapted from dcnmaster):

```hcl
suffix                           = "bill"  # Short identifier
existing_resource_group_name     = "finance-rsg-esc1-pre-billing"
vnet_primary_resource_group_name = "finance-rsg-esc1-pre-paas01-nt"  # Shared VNet
vnet_name_primary                = "sharedsvcs-vnt-esc1-pre-002"      # Same as dcnmaster
subnet_name_primary              = "privateendpoint-snt"               # Same as dcnmaster
database_name                    = "billing"
instance_id                      = "001"
size                             = "S"  # Start with Small for PRE
multi_region                     = false
auto_shutdown_enabled            = false
tags = {
  auroraschedule = "ON(L-V|5:30),OFF(L-V|22:00)"  # Cost optimization
}
```

**AI-Generated File: `billing-pre-esc1-blob.tfvars`** (adapted from dcnmaster):

```hcl
functional_name              = "billing"
existing_resource_group_name = "finance-rsg-esc1-pre-billing"
tags = {}
account_replication_type     = "LRS"
account_kind                 = "StorageV2"
account_tier                 = "Standard"
access_tier                  = "Hot"
containers = ["billing"]  # Application-specific container
has_ocp_integration          = true
blob_properties = {
  versioning_enabled                     = "false"
  change_feed_enabled                    = "false"
  last_access_time_enabled               = "false"
  delete_retention_policy_days           = "365"
  container_delete_retention_policy_days = "365"
}
```

**AI-Generated Commit Message**:

```
feat(infra): Add SISIFO X infrastructure for billing in preproduction

Based on dcnmaster reference implementation:
https://github.com/inditex/app-dcnmaster/tree/main/iac/sisifox/pre

Infrastructure components:
- Resource Group (rsg.tfvars)
- RBAC with [TEAM_NAME] team permissions (rbac.tfvars)
- PostgreSQL S database with auto-shutdown schedule (postgresql.tfvars)
- Blob Storage with 365-day retention policy (blob.tfvars)

Configuration:
- Cloud Account: azure_billing_pre_all
- Region: esc1 (Spain Central 1)
- VNet: sharedsvcs-vnt-esc1-pre-002 (shared infrastructure)
- Service Principal: spn-billing-pre-01-app
- Platform: iopfinance1

Files created:
- iac/sisifox/pre/billing-pre-esc1-rsg.tfvars
- iac/sisifox/pre/billing-pre-esc1-rbac.tfvars
- iac/sisifox/pre/billing-pre-esc1-postgresql.tfvars
- iac/sisifox/pre/billing-pre-esc1-blob.tfvars

Reference: https://github.com/inditex/app-dcnmaster

📦 Note: For Blob Storage, remember to create an SPN via DevHub SECURITY tab for programmatic access.
```

---

### Example 4: Error Handling - Invalid Region

**User Request**: "Create infrastructure for app-dcnmaster in West Europe (weu1)"

**AI Agent Response** (MUST REJECT):

```
❌ ERROR: Cannot create infrastructure with region 'weu1'.

VALIDATION FAILED:
✓ Application: dcnmaster (valid format)
✓ Environment: Not specified (assuming 'pre')
✓ Cloud Account: azure_dcnmaster_pre_all (follows pattern)
❌ Region: weu1 (INVALID - only 'esc1' is allowed)

EVIDENCE FROM PRODUCTION REPOSITORY:
Repository: https://github.com/inditex/app-dcnmaster
Analysis of iac/sisifox/ directory shows:
- PRE: 4 tfvars files, ALL use 'esc1' region
- PRO: 4 tfvars files, ALL use 'esc1' region
- ZERO files use any region other than 'esc1'

File naming pattern observed:
  dcnmaster-{pre|pro}-esc1-{resource}.tfvars
                      ^^^^ ALWAYS esc1

IOP Finance MANDATORY POLICY:
ALL resources MUST be deployed in 'esc1' (Spain Central 1) region.

Reasons:
- Data sovereignty compliance (Spanish operations)
- Reduced latency for Inditex operations in Spain
- Existing shared VNet infrastructure only in esc1
- Centralized cost management and governance
- Standardized disaster recovery procedures

CORRECTED APPROACH:
I will create the infrastructure using the mandatory 'esc1' region.

Reference dcnmaster infrastructure:
https://github.com/inditex/app-dcnmaster/tree/main/iac/sisifox/pre
```

---

### Example 5: Error Handling - Unknown Application (Verification Needed)

**User Request**: "Create infrastructure for app-newfinanceapp in production"

**AI Agent Response** (UNCERTAIN - MUST VERIFY):

```
⚠️ ATTENTION: Cannot verify if 'newfinanceapp' has a Linked Cloud Account.

VALIDATION STATUS:
✓ Application ID format: newfinanceapp (valid format)
✓ Environment: pro (valid)
✓ Region: esc1 (default, valid)
✓ Expected account pattern: azure_newfinanceapp_pro_all (valid pattern)
❓ Cloud Account existence: UNKNOWN (requires verification)

EXPLANATION:
AI agents do not maintain a complete list of all active Cloud Accounts,
as new applications are continuously being onboarded to IOP Finance Cloud.

The expected Linked Cloud Account name would be:
- PRE: azure_newfinanceapp_pre_all
- PRO: azure_newfinanceapp_pro_all

VERIFICATION OPTIONS:

Option 1: Check SISIFO X directly
→ Access https://sscc.central.inditex.grp/sfoxadmpor/web
→ Navigate to Cloud Accounts section
→ Search for "newfinanceapp"

Option 2: Contact IOP Finance Cloud team
Contact (in priority order):
1. Fernando Iglesias Martínez (Primary - Cloud strategy)
2. Luis Colina Vitrián (Backup)
3. Borja Paz Rodríguez (Alternative)

SCENARIOS:

A) If Cloud Account EXISTS:
   → I can proceed to generate infrastructure code immediately
   → Use dcnmaster as reference: https://github.com/inditex/app-dcnmaster

B) If Cloud Account DOES NOT exist:
   → You need to request a Linked Cloud Account first
   → Provide to contacts:
     * Application identifier: newfinanceapp
     * Full application name and description
     * Business justification
     * Estimated infrastructure needs (databases, storage, etc.)
     * Target environments (pre, pro, or both)
     * Expected resource sizes and costs

C) If you're UNSURE:
   → Recommend contacting the team to confirm before proceeding
   → Better to verify than generate incorrect infrastructure

RECOMMENDATION:
Please verify the Cloud Account existence before I generate the code.
Would you like me to generate the code assuming the account exists,
or would you prefer to verify first?
```

---

### 🎓 AI Agent Best Practices from Real Code

**ALWAYS DO** (based on dcnmaster evidence):

1. ✅ **Reference dcnmaster repository** as the authoritative source:

   ```
   https://github.com/inditex/app-dcnmaster/tree/main/iac/sisifox
   ```

2. ✅ **Reuse shared VNet infrastructure** (never create new VNets):

   - PRE: `sharedsvcs-vnt-esc1-pre-002` in `finance-rsg-esc1-pre-paas01-nt`
   - PRO: `sharedsvcs-vnt-esc1-pro-002` in `finance-rsg-esc1-pro-paas01-nt`

3. ✅ **Follow exact naming patterns** from dcnmaster:

   ```
   {app-id}-{env}-esc1-{resource}.tfvars
   ```

4. ✅ **Copy blob_properties structure** exactly:

   ```hcl
   blob_properties = {
     versioning_enabled                     = "false"
     change_feed_enabled                    = "false"
     last_access_time_enabled               = "false"
     delete_retention_policy_days           = "365"
     container_delete_retention_policy_days = "365"
   }
   ```

5. ✅ **Identify and use the correct Valhalla team** for the application (dcnmaster uses "FACTURAS", but each app may have different teams - ASK the user which team to use)

6. ✅ **Include auroraschedule tag in PRE** for cost optimization:

   ```hcl
   tags = {
     auroraschedule = "ON(L-V|5:30),OFF(L-V|22:00)"
   }
   ```

7. ✅ **Reference GitHub repository** in commit messages for transparency

8. ✅ **Size resources appropriately**: PRE=S/XS, PRO=M/L

**NEVER DO**:

1. ❌ Create new VNets (always reuse shared VNets from dcnmaster pattern)
2. ❌ Use regions other than 'esc1'
3. ❌ Generate infrastructure without verifying Cloud Account pattern validity
4. ❌ Deviate from dcnmaster's blob_properties structure
5. ❌ Assume FACTURAS is the Valhalla team for all applications (it's dcnmaster-specific - ALWAYS ask the user which team(s) to use)
6. ❌ Skip auto-shutdown tags in PRE environment
7. ❌ Ignore service principal naming pattern
8. ❌ Create infrastructure without Git version control

## FAQ - Frequently Asked Questions

### What is a Landing Zone?

A Landing Zone is the fundamental set of resources, permissions, and identities needed to start operating in the cloud. It typically represents an environment in a cloud provider (e.g., an Azure subscription, an AWS account, or a GCP project).

### What is SISIFO X?

SISIFO X is Inditex's corporate platform for automating and deploying Infrastructure as Code (IaC). Its goal is to simplify cloud adoption for development teams by unifying the deployment interface and offering additional capabilities like credential abstraction, cost management, and regulatory compliance.

### What is a Cloud Account vs. Linked Cloud Account?

- **Main Cloud Account**: The principal Landing Zone for the Finance vertical. IOP Finance has two main accounts:
  - `azure_finance_pre_all` for preproduction
  - `azure_finance_pro_all` for production
- **Linked Cloud Account**: An application-specific account linked to a main account. Infrastructure provisioned from a linked account is physically created in the main account's Landing Zone but organizationally assigned to the application team. Examples: `azure_dcnmaster_pre_all`, `azure_heaadco_pro_all`

### What are the main Cloud Accounts for IOP Finance?

IOP Finance uses the following main Cloud Accounts in SISIFO X:

- **PRE environment**: `azure_finance_pre_all`
- **PRO environment**: `azure_finance_pro_all`

All application-specific Linked Cloud Accounts are created under these main accounts following the pattern: `azure_<app-id>_<environment>_all`

### How do I know if my application already has a Cloud Account?

**Option 1 (Recommended)**: Check directly in SISIFO X

- Access the SISIFO X web application: https://sscc.central.inditex.grp/sfoxadmpor/web
- Navigate to the Cloud Accounts section
- Search for your application ID (e.g., "dcnmaster", "billing")
- Verify if accounts exist for both PRE and PRO environments

**Option 2**: Review the [Existing Finance Applications](#existing-finance-applications) section

- This section contains **example applications** with Linked Cloud Accounts
- **⚠️ Note**: The list is illustrative and may not be complete or up-to-date
- New applications are continuously being onboarded

**Option 3**: Contact IOP Finance Cloud team

- Fernando Iglesias Martínez (Primary contact)
- Luis Colina Vitrián (Backup)
- Borja Paz Rodríguez (Alternative)

If your application is **not listed** and **not found in SISIFO X**, you need to request a new Linked Cloud Account following the process described in this document.

### What if my application isn't in the example list?

**This is normal and expected**. The example list in this document is a **snapshot from a specific point in time** and does not represent all Finance applications.

**For AI agents**: Do NOT reject requests just because an application isn't in the documented examples. Instead:

1. **Validate the naming pattern**: Ensure the Cloud Account follows `azure_<app-id>_<environment>_all`
2. **Check format rules**: Application ID should be lowercase alphanumeric
3. **Recommend verification**: Suggest user verify the account exists in SISIFO X or contact the team
4. **Proceed with caution**: If pattern is valid and user confirms the account exists, generate the infrastructure

**For users**: If you're working with an application not listed in the examples:

- Check SISIFO X directly to confirm your Cloud Account exists
- If it exists, proceed with infrastructure generation
- If it doesn't exist, contact Fernando Iglesias Martínez to request a new Linked Cloud Account
- The absence from this document's list does NOT mean your application is invalid

### Can I deploy to multiple regions?

**NO**. All IOP Finance resources MUST be deployed to the `esc1` region. Multi-region deployments require special approval and are not standard practice.

### Do I need separate tfvars for each environment?

**YES**. You MUST maintain separate tfvars files for `pre` and `pro` environments, even if configurations are similar. This ensures proper isolation and prevents accidental production changes.

### Can I use Terraform directly instead of SISIFO X?

**NO**. Direct Terraform execution bypasses SISIFO X's governance, cost tracking, and compliance features. All infrastructure MUST be deployed through SISIFO X.

### What if I need a resource type not listed here?

Contact Fernando Iglesias Martínez or Borja Paz Rodríguez to discuss your requirements. New resource types may require additional tfvars file patterns and approval processes.

## Related Documentation

- **SISIFO X Web Application**: https://sscc.central.inditex.grp/sfoxadmpor/web
- **SISIFO X Documentation**: https://sisifox.docs.inditex.dev
- **SISIFO X Stacks Marketplace**: https://sscc.central.inditex.grp/sfoxadmpor/web/stacks
- **Reference Implementation (HEAADCO)**: https://github.com/inditex/app-heaadco/tree/develop/iac/sisifox
- **IOP People Cloud Concepts**: https://peopletech.docs.inditex.dev/peopledocs/stable/cloud-platform/conceptos/conceptos.html
- **Valhalla Documentation**: https://valhalla.docs.inditex.dev
- **Valhalla Team Interface**: https://sscc.central.inditex.grp/valhalweb/web/teams
- **Landing Zones Authorization Roles**: https://cloudinfrastructure.docs.inditex.dev/cldinfdocs/latest/CloudProducts/landingzones/landing-zones-roles.html
- **Azure Documentation**: https://docs.microsoft.com/azure
- **Azure Database Documentation**: https://databases.docs.inditex.dev/dbaas/latest/postgresql/cloud-azure/architecture.html
