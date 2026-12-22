/** How far to scroll a list so that item is inside it (0 = already visible), leaving it mid-list when it was not. */
export function scrollFor(list, item) {
  if (item.top >= list.top && item.bottom <= list.bottom) return 0;
  return (item.top + item.bottom) / 2 - (list.top + list.bottom) / 2;
}
