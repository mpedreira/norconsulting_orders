---
description: "Instructions for extracting documentation from Jira. Useful in the Documentation agent."
---

### Extract Documentation from JIRA Project**

Process:

### Step 1: Evaluate JIRA Project Key or JIRA URL

1. **If JIRA URL:** **Attempt to open and fetch content over each link**,
    1. Fetch content using **Jira MCP**. 
    2. If the issue is Initiative or Epic **Fetch child issues** for that jira issue found.
    3. Descriptions conversion to Markdown format. 
    **IMPORTANT** Use `markdown.conversion.instructions.md` to have well formatted markdown files.
    4. Create a "slugified" filename to use in the .md file. Example "Main Feature" md file -> `main-feature.md`.
    5. **Save the full content** of the `.md` file inside the `docs/functional-documentation` folder in a single operation. 
        - If the extraction is successful, Continue with from the step **Step 4: Creation of the General Index** in the agent chat mode `Documentation.chatmode.md`.
        - If the extraction fails or returns an error, ask Would you like to try again using the Jira tools, or switch to the Chrome MCP extraction method?
            1. **If the user choose JIRA**, use **JIRA MCP (flow) steps** to extract documentation pages.
            2. **If the user choose Chrome MCP**, use **Chrome MCP (browser flow) steps** to extract documentation pages.

2. **If JIRA PROJECT KEY:** Proceed to Step 2 **Confirm date range**. to request the user period of time to extract closed epics.

### Step 2: Confirm date range

1. **Request user** the period of time to extract closed epics (by default 6 months).
2. **IMPORTANT**: Ensure that you always have a valid date range before proceeding.

### Step 3: Extraction epics

1. Use **Jira MCP** to extract all the epics closed in that period time confirmed for that Jira Project. 
    - Use Delivery Date with custom field `customfield_19360` and Epic `issuetype = Epica` and status closed `status in (Closed)`.

    Example OK payload:
    ```json
    {
        "fields": "summary,description",
        "jql": "project = ICPRCPP AND issuetype = Épica AND status in (Closed) AND cf[19360] >= -180d",
        "limit": 50
    }
    ```

    Example KO payload:
    ```json
    {
        "fields": "summary,description",
        "jql": "project = ICPRCPP AND issuetype = Épica AND status in (Closed, Done) AND cf[19360] >= -180d",
        "limit": 50
    }
    ```
2.  Create a file containing the response `epics-to-process.json`. Save it in the `docs/functional-documentation` folder in a single operation. **IMPORTANT** If it already existed, delete the content and start from empty

3. **IMPORTANT**: Ensure that the file `epics-to-process.json` is locally created in `docs/functional-documentation` before proceeding to the next step.

4. **IMPORTANT**: Ensure that the file `epics-to-process.json` is empty in this point. If it is not empty, delete the content and start from empty.

5. Create `.md` file inside the `docs/functional-documentation` where you will gather all the information about the epics you are going to explore. Name example: "Extracción_-30d_JIRAProject_20211209" `.md`


### Step 4: Navigation, Extraction, and File Creation

1. **Go through the epics in the file `epics-to-process.json` one by one and perform the following steps for each of them.** 
    1. Read the epic key from `docs/functional-documentation/epics-to-process.json`.
    2. For each key **Fetch epic child issues**. Use **Jira MCP** to extract all the user stories and technical improvements linked to each epic not in status Discarded.
        - Use the custom field for Epic Link `customfield_11760` to extract all the issues linked to each epic.
        Example OK jira_search payload epic child issues:
        ```json
        {
            "fields": "summary,description",
            "jql": "cf[11760] = ICPRCPP-XXXX AND status not in (Discarded)",
            "limit": 50
        }
        ```
        - Description field will be **IMPORTANT** for the next step.

    4. **Aggregate content** for each epic and their child issues add the information in the file created in step 3.5. **IMPORTANT** I don't want a file for each epic, I just want one consolidated file that aggregates everything. The route will be as follows:
        -Convert content from Jira descriptions format to Markdown format.
        **IMPORTANT** Use `markdown.conversion.instructions.md` to have well formatted markdown files.
        - Process the epic's own description in the `docs/functional-documentation/epics-to-process.json`.
        - Process descriptions of all its own child issues, ensuring a comprehensive overview. You go very into detail functional but technical references as much as possible.
        - If an epic has no child issues, add only the epic's information. Do not skip it.
        - If you find any problems with conectivity or process data, read `epics-to-process.json` again to continue with the process.

    5. **IMPORTANT** persist the file after processing each epic, do not wait to the end of the iteration to persist all the files at once. In the next iteration, you will add the content, never overwrite it.

2. **IMPORTANT**: Ensure that at the end of this step you have all epics processed and the file created in `docs/functional-documentation` folder matching all the number of items in `epics-to-process.json` before proceeding to the next step.

### Step 5: Contine with the agent chatmode instructions

1. **This step must only run AFTER all epics from Step 3 have been processed.**
2. **This step must only run AFTER all json files from Step 3 have been processed.** Check you have all the files created in `docs/functional-documentation` folder matching all the number of items in `epics-to-process.json`.
3. Continue with from the steps in the agent chat mode `Documentation.chatmode.md`:
    - **Step 4: Creation of the General Index (`README.md`)**
    - **Step 5: Creation of the Product Summary as a Copilot Instruction**
    - **Step 6: Finalization**