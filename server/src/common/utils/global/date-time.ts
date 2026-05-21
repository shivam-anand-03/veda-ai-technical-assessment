export function getCurrentDateTime(): {
  systemDate: string;
  systemTime: string;
} {
  const now = new Date();

  return {
    systemDate: now.toISOString().split("T")[0] ?? "",
    systemTime: now.toTimeString().slice(0, 5),
  };
}
