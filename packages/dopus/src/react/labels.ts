/**
 * Every string the chat shows, in English. dopus ships no translations: pass `labels` with your i18n library's strings
 * (any subset; the rest stay English). The shell's and the stock plugins' defaults live here, in one place.
 */
export const DEFAULT_LABELS = {
  title: 'Assistant',
  placeholder: 'Ask anything…',
  send: 'Send',
  stop: 'Stop',
  retry: 'Retry',
  newChat: 'New chat',
  tooLong: 'Too long to send. Start a new chat or shorten your message.',
  /** The route answered 401: not signed in (e.g. `requireUser`). */
  signIn: 'Sign in to use the assistant.',
  /** The route answered 403: no access, or a request from another site. */
  forbidden: "You don't have access to the assistant.",
  /** The route answered 429, e.g. from your rate limit in `beforeRequest`. */
  rateLimited: 'Too many requests. Try again in a moment.',
  /** Any other failure. */
  error: 'Something went wrong.',
  thinking: 'Thinking…',
  running: 'Running',
  needsApproval: 'Needs your approval',
  approve: 'Approve',
  decline: 'Decline',
  approved: 'Approved',
  declined: 'Declined',
  notRun: 'Not run',
  approveAll: 'Approve all',
  declineAll: 'Decline all',
  failed: 'Failed',
  details: 'Details',
  jobRunning: 'Working in the background',
  jobDone: 'Background task finished',
  open: 'Open assistant',
  unread: 'New reply',
  close: 'Close assistant',
  attach: 'Attach file',
  removeFile: 'Remove',
  uploading: 'Uploading…',
  uploadFailed: 'Upload failed',
  fileTooLarge: 'File is too large',
  tooManyFiles: 'Too many files',
}

export type AgentChatLabels = typeof DEFAULT_LABELS
