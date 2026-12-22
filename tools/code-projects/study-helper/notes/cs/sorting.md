# Sorting

## Bubble sort
Compare each pair of neighbours, and swap them when they are in the wrong order. Repeat until a pass makes no swap. The worst case is O(n^2).

## Merge sort
Split the list in half until each part holds one item. Then merge the parts in order. It takes O(n log n) in every case, and it needs extra memory.

## Quick sort
Choose a pivot. Put the smaller items before it and the larger ones after it, then do the same to each side. On average it takes O(n log n), and O(n^2) at worst.
