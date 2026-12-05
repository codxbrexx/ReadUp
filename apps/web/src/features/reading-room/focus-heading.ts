/** Move keyboard and screen-reader focus to the new step after an in-page transition. */
export function focusHeading(heading: HTMLHeadingElement | null) {
  heading?.focus();
}
