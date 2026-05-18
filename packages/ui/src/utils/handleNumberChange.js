export function handleNumberChange(e, onChange) {
  let value = e.target.value;
  if (!/^\d*\.?\d*$/.test(value)) return;
  if (value === "") {
    onChange("");
    return;
  }
  if (value.endsWith(".")) {
    onChange(value);
    return;
  }
  const parsed = Number(value);
  onChange(isNaN(parsed) ? "" : parsed);
}
