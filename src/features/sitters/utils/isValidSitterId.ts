const BIGINT_MAX = 9223372036854775807n;

export function isValidSitterId(sitterId: string): boolean {
  if (sitterId.length > 19 || !/^[1-9]\d*$/.test(sitterId)) {
    return false;
  }

  return BigInt(sitterId) <= BIGINT_MAX;
}
