export function inquiryReference(id: number) {
  return `INQ-${id}`;
}

export function inquiryIdFromReference(value: string) {
  const match = /^INQ-([1-9][0-9]{0,15})$/i.exec(value);
  const id = Number(match?.[1]);
  return Number.isSafeInteger(id) ? id : null;
}
