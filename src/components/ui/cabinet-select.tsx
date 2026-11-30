import type { ComponentProps } from "react";
import styles from "./cabinet-form-controls.module.css";
import { InlineSelect } from "./inline-select";

const selectStyles = {
  label: styles.label,
  trigger: styles.trigger,
  list: styles.menu,
  option: styles.option,
};

export function CabinetSelect(
  props: Omit<ComponentProps<typeof InlineSelect>, "styles">,
) {
  return <InlineSelect {...props} styles={selectStyles} />;
}
