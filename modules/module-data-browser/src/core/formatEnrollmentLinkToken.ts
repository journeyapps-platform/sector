export function formatEnrollmentLinkToken(suffix?: string) {
  if (!suffix) {
    return '';
  }
  return `******${suffix}`;
}
