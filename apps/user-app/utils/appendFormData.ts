interface RNFile {
  uri: string;
  name?: string | null;
  type?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
}

export function appendFormData(data: any, formData: FormData = new FormData(), parentKey: string = ""): FormData {
  if (data === null || data === undefined) return formData;

  const isRNFile = data && typeof data === "object" && "uri" in data && typeof data.uri === "string";

  if (isRNFile) {
    const file = data as RNFile;

    const filePayload = {
      uri: file.uri,
      name: file.fileName || file.name || `image_${Date.now()}.jpg`,
      type: file.mimeType || file.type || "image/jpeg",
    };

    formData.append(parentKey, filePayload as any);

    return formData;
  }

  if (Array.isArray(data)) {
    data.forEach((val, i) => {
      const newKey = parentKey ? `${parentKey}[${i}]` : i.toString();
      appendFormData(val, formData, newKey);
    });
    return formData;
  }

  if (typeof data === "object" && !(data instanceof Date)) {
    Object.keys(data).forEach(key => {
      const newKey = parentKey ? `${parentKey}.${key}` : key;
      appendFormData(data[key], formData, newKey);
    });
    return formData;
  }

  const value = data instanceof Date ? data.toISOString() : String(data);
  formData.append(parentKey, value);

  return formData;
}
