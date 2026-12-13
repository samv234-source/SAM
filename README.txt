CNF APPROVAL PORTAL — SINGLE-FOLDER WEBSITE

Files:
- index.html: application screens and CNF preparation form
- styles.css: responsive styling
- app.js: calculations, approval workflow, dashboard and browser storage

HOW TO RUN
1. Extract the ZIP.
2. Open index.html in a modern browser (Chrome, Edge, Safari or Firefox).
3. Use Create CNF / CNF Preparation to enter a CNF.
4. Add item rows in Detailed CNF Calculation. Budget, existing value, revised value, GST and variation calculate automatically.
5. Save & Submit for Approval. Use Approvals & SCM to record decisions.
6. Export CSV from the top-right button.

WORKFLOW IMPLEMENTED
- Initiator submits CNF.
- Project Manager approval is mandatory.
- Services CNF: Construction Manager, then Construction Head.
- Project Head, then BU Head.
- CEO approval is added only when revised CNF total (including GST) is greater than INR 25,00,000 AND the calculated variation over budget is positive.
- After all applicable approvals, CNF moves to SCM.
- SCM records PO reference and closure remarks to close the CNF.

CALCULATION RULES
- Budget total = sum of line-item budgets.
- Existing PO value = existing quantity × existing unit rate.
- Revised value = revised quantity × revised unit rate.
- Variation = revised value (ex-GST) minus budget total.
- GST is applied at the GST percentage entered in the form (default 18%).
- Revised total = revised value + GST.
- Positive variation is treated as out-of-budget for the CEO approval condition.

IMPORTANT LIMITATIONS
- This is a browser-based prototype. Data is saved only in the browser's localStorage on the device/browser where it is entered.
- It does not provide multi-user login, server database, email notifications, digital signatures, access controls or audit-grade tamper protection.
- Role selection is a workflow simulation, not identity verification. The person using the page must select the correct current role.
- The attached workbook has been used as the reference for the Change Note Form, amendment comparison and detailed calculation structure. This prototype makes the budget and variation computation automatic from the item-level calculation table.
- Before production deployment, confirm whether the CEO threshold should use ex-GST or incl-GST CNF amount, and whether positive variation is the approved definition of out-of-budget.
