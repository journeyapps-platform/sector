---
'@ja-platform/reactor-mod-data-browser': major
---

### Model views

- Right-click a column heading to switch between labels and schema names for table headers and visible-column lists. The same preference is available under **Data browser → Column labels**. Labels are the default.
- Save a set of visible columns for each model and connection. Opening a model starts in **Default**. To open a named view, use the model’s **Views** folder or the **View** menu beside the page controls. Restoring a query tab also restores its selected view.
- Right-click a model’s **Views** folder to create a view. The view form lets you toggle individual columns, show or hide all fields, and save a copy under a new name. Named views can be renamed or deleted. The default view keeps its name and automatically includes new model fields.
- Right-click a column heading to hide it or reset the current view to show all columns. On filterable columns in a simple query, the same menu lets you add, edit, or clear the field’s filter.

### Search and table controls

- The **Actions** column at the end of each object table lets you edit a row. For saved users it also includes a device button to open enrollment in the legacy data browser. Enrollment is also available from the context menu and beside the ID in the object editor.

- Select two objects, right-click either row, and choose **Compare selected JSON** for a read-only diff. To pick the second object interactively, right-click the first and choose **Compare JSON with…**.

- Search across a model’s fields from the toolbar or the **Search all objects** action. Press Enter to open search results in a separate tab with the current view. Searching again from that tab updates its results. Results are paginated, with a prompt to refine the search when the backend has more matches.
- Bookmark a search and recall it from saved queries. Existing saved queries continue to load with their filters and sort order.
- Create objects and search from a dedicated toolbar above the table. Pagination remains available when table controls are shown only at the top.
- Click a filter chip to edit it. A sortable heading cycles through ascending, descending, and unsorted. A toolbar sort chip toggles between ascending and descending. Its × button removes the sort.
- Double-click a table cell, including its padding, to open the row’s object. Right-click to open the object’s actions. The object editor and JSON panel now display the underlying object’s ID.
- Saving an edited datetime preserves the selected date and time.
- Choose **Data browser → Object editor behavior** to open objects in tabs or replace the first open object editor.

### Integration changes

- Upgrade the host to Reactor 9.1.0. Table double-click and context-menu callbacks now receive one object containing the row, cell, and pointer position. Sector also uses Reactor Editor 2.4.0.
- Extensions can use `QueryViewEntity` and `QueryViewStore` to work with views, and `SearchModelAction` to open a `SearchQuery`. Query implementations use `QueryType.SIMPLE` and `QueryType.SEARCH`, which serialize to the existing strings `simple` and `search`.
