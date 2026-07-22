# Updating or creating AI assisted API generation instructions

This document describes the process for updating existing AI assisted API generation instructions or creating new ones in the `cac-moyaagentrules/rules/api` folder.

## Overview

All changes to API instructions must follow a structured workflow that includes:

1. Opening a GitHub issue to propose and gather feedback
2. Creating a Pull Request with your changes
3. Obtaining approval from the API office team (role: `inditex/APIOFFICE-poweruser`)

This process ensures that all changes to API generating instructions are properly reviewed and validated before being merged into the repository.

## Process Overview

### Step 1: Open a GitHub issue

Before making any changes, you should open a **GitHub issue** to propose your changes and gather feedback from the API office team.

**Why use an issue first?**

- Allows the team to discuss the proposed changes before starting them. They may not be necessary.
- Prevents duplicate work by identifying existing issues
- Gathers requirements and feedback early in the process
- Improves decision-making before code changes are made

**How to open an issue:**

1. Go to the repository's **issues** tab
2. Click **New issue**
3. Provide a clear and descriptive title for your proposal
4. In the description, explain:
   - The purpose of the rule update or new rule
   - The motivation behind the change
   - Any specific requirements or constraints
   - Links to relevant documentation or issues
5. Add the `kind-improvement` tag for existing instructions update, or the `kind-feature` tag for new instructions set creation.
6. Post the issue and wait for feedback from team members

### Step 2: Create a feature branch

Once the issue has gathered sufficient feedback and there is consensus, proceed to create a feature branch for your changes.

**Branch naming conventions:**

Follow the [branch naming conventions](https://github.com/inditex/lib-engiprod/blob/main/docs/guides/contributing/CONTRIBUTING-GH-Issues.md#supporting-branches) defined in the Inditex contributing guidelines.

Make the required changes and proceed to next step.

### Step 3: Open a Pull Request

**How to open a Pull Request:**

Once your changes are commited and pushed to your feature branch, you can choose either to follow one of these methods:

- From **Pull requests** tab
   1. Go to repository's **Pull requests** tab
   2. Click on **Create pull request**
   3. Select `main` on _base branch_ dropdown
   4. Select your branch on _compare_ dropdown
   5. Follow the same tag convention as explained for issues.
   6. Write an appropriate title as explained in [How to prepare a pull request](https://github.com/inditex/lib-engiprod/blob/main/docs/guides/contributing/CONTRIBUTING-GH-Issues.md#how-to-prepare-a-pr) section of the Inditex contributing guidelines. Also, write a detailed description of the changes.
   7. Click on **Create pull request** again to finish the process.

- From your changes branch
  1. Navigate to your feature branch. You'll be able to see your last modified files.
  2. Click on **Compare and pull request** in the banner above
  3. Make sure the `main` branch is selected in the _base branch_ dropdown
  4. Make sure your feature branch is selected in the _compare_ dropdown
  5. Write an appropriate title and description following the mentioned guidelines.
  6. Click on **Create pull request**
