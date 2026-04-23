function serializeValue(value) {
  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeValue(item));
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "object") {
    if (typeof value.toNumber === "function") {
      return value.toNumber();
    }

    const output = {};
    for (const [key, item] of Object.entries(value)) {
      output[key] = serializeValue(item);
    }
    return output;
  }

  return value;
}

module.exports = { serializeValue };
