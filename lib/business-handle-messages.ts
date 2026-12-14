/** Display copy only. Retain API error keys understood by installed clients. */
const messages = new Map<string, string>([
  ['Enter a page handle.', 'Enter a link name.'],
  ['This handle is not available.', 'This link name is not available.'],
  ['This handle is already taken. Choose another.', 'This link name is already in use. Choose another.'],
  ['Could not check this handle. Try again.', 'Could not check this link name. Try again.'],
  ['You can change your handle once every 30 days.', 'You can change your link once every 30 days.'],
  ['You can change your handle once every 30 days. Contact support for help.', 'You can change your link once every 30 days. Contact support for help.'],
]);
export function businessHandleMessage(message: string): string {
  return messages.get(message) ?? message;
}
