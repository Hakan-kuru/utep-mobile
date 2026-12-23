export function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : 'Beklenmeyen bir hata oluştu.';
}
