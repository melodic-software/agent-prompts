# Collection Views

## View Types

- List vs. table vs. card view (mostly text, quick to scan vs. facts compared in columns vs. few or mixed items, poor for comparing)
- Table vs. data grid vs. treegrid (cells only to read vs. cells reached with arrow keys and often edited vs. a grid whose rows unfold)
- Board view / kanban board (cards stand in one column per value, such as status; moving a card changes the value)
- Feed pattern vs. feed layout (a list that loads more entries while scrolling vs. equal items in a grid that gains columns with width)

## Ordering

- Sort indicator (an arrow in the column header shows which column sorts the rows, and in which direction)
- Multi-column sort (a second column orders the rows that are equal in the first)
- Manual order (people drag rows into place; decide what happens to it while a sort is on)
- Group by (rows are split into sections by one value; say whether dragging a row to another section changes that value)

## Narrowing

- Property filter / filter builder (conditions made of property, operator, and value, such as status = open, kept as removable tokens)
- Saved view / saved filter set (filter, sort, and grouping kept under a name; mark unsaved changes, and let a link's own filter win)

## Bulk Actions

- Bulk selector (a checkbox with a menu for page, all, or none; half-filled while only some items are chosen)
- Select page vs. select all (only the rows on this page vs. every match on all pages; state which one, with the count)
- Batch action bar (appears once something is selected, with the count, the actions, and a way to cancel)
- Bulk editor (the chosen items open as one table, where many values are changed and saved together)

## Columns

- Record identifier column (the first column names each row in words people know, not by a machine-made ID)
- Column visibility menu (hides, shows, and reorders columns, and tells how many are hidden)
- Right-aligned numbers (digits of equal rank stand below each other, so that sizes compare at a glance)

## Rows

- Inline row actions (actions for one row, at its end; if they appear on hover, show them on focus and on touch screens too)
- Expandable row (opens extra detail beneath itself; if that gets cramped, use a side panel or a page of its own)
- Zebra striping (every second row is tinted to keep the eye in its row; common advice, though a 2007 test found little gain)
- Scroll position restoration (coming back from an item, the list stands where it was left)
