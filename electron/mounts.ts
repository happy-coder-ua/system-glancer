/** Lists the mount points of file systems that cannot be written to, from /proc/self/mountinfo. */
export function parseReadOnlyMounts(mountInfo: string): Set<string> {
  const readOnlyMounts = new Set<string>();

  for (const line of mountInfo.split('\n')) {
    // Optional fields make the first half vary in length, so the dash is the only fixed point.
    const [mountFields, fileSystemFields] = line.split(' - ');
    const mount = mountFields.split(' ')[4]?.replace(/\\([0-7]{3})/g, (_match, code: string) => (
      String.fromCharCode(Number.parseInt(code, 8))
    ));
    // These options describe the file system itself; a writable one can also have read-only mounts.
    const options = fileSystemFields?.split(' ')[2]?.split(',');
    if (!mount || !options) {
      continue;
    }

    // A later mount on the same path hides the earlier one.
    if (options.includes('ro')) {
      readOnlyMounts.add(mount);
    } else {
      readOnlyMounts.delete(mount);
    }
  }

  return readOnlyMounts;
}
