# Collection Views

## View Types

- List vs. table vs. card view (rows of mostly text vs. facts compared in columns vs. few items with pictures or mixed facts)
- Table vs. data grid (cells are only read vs. cells are edited or hold controls, and arrow keys move between them)
- Treegrid (a data grid whose rows can open to show child rows)
- Board view / kanban board (cards stand in one column per value, such as status; moving a card changes the value)
- Feed (more entries load as the person scrolls; suits browsing, not finding or comparing)

## Ordering

- Sort indicator (an arrow in the column header shows which column sorts the rows, and in which direction)
- Multi-column sort (a second column orders the rows that are equal in the first)
- Manual order (people drag rows into place; decide what happens to it while a sort is on)
- Group by (rows are split into sections by one value; say whether dragging a row to another section changes that value)

## Narrowing

- Property filter / filter builder (conditions made of property, operator, and value, such as status = open, kept as removable tokens)
- Saved view / saved filter set (a filter, sort, or grouping kept under a name and opened again in one step)
- Unsaved view changes (a mark shows that a saved view was altered; offer update, save as new, and go back)
- Default view (what opens first; a link that carries its own filter wins over it)

## Bulk Actions

- Bulk selector (a checkbox with a menu for page, all, or none; half-filled while only some items are chosen)
- Select page vs. select all (only the rows on this page vs. every match on all pages; state which one, with the count)
- Batch action bar (appears once something is selected, with the count, the actions, and a way to cancel)
- Bulk editor (the chosen items open as one table, where many values are changed and saved together)

## Row Details

- Inline row actions (actions for one row, at its end; if they appear on hover, show them on focus and on touch screens too)
- Row expansion (more facts open below the row, so the place in the table is kept)

## Display Preferences

- Column visibility and order (people hide and move columns; show that some are hidden)
- Items per page
- Zebra striping (every second row is tinted, so the eye stays in its row)
- Scroll position restoration (coming back from an item, the list stands where it was left)
