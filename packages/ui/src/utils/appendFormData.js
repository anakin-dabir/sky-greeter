export function appendFormData(data, formData = new FormData(), parentKey = "") {
  if (data === null || data === undefined) return formData;

  if (data instanceof File) {
    formData.append(parentKey, data);
  } else if (typeof data === "object" && !Array.isArray(data)) {
    Object.keys(data).forEach(key => {
      const newKey = parentKey ? `${parentKey}.${key}` : key;
      appendFormData(data[key], formData, newKey);
    });
  } else if (Array.isArray(data)) {
    data.forEach((val, i) => {
      const newKey = parentKey ? `${parentKey}[${i}]` : i;
      appendFormData(val, formData, newKey);
    });
  } else {
    formData.append(parentKey, data);
  }

  return formData;
}
