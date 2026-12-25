import { describe, expect, it } from 'vitest';
import { parseReadOnlyMounts } from './mounts';

describe('parseReadOnlyMounts', () => {
  it('finds file systems that cannot be written to', () => {
    const mounts = parseReadOnlyMounts([
      '28 1 254:0 / / rw,relatime shared:1 - ext4 /dev/vda rw,errors=remount-ro',
      '90 28 8:17 / /media/sekam/Ubuntu\\04024.04 ro,nosuid shared:2 master:1 - iso9660 /dev/sdb1 ro,iocharset=utf8',
      '',
    ].join('\n'));
    expect([...mounts]).toEqual(['/media/sekam/Ubuntu 24.04']);
  });

  it('ignores read-only mounts of a writable file system', () => {
    expect(parseReadOnlyMounts('30 28 8:2 /srv /srv ro,relatime - ext4 /dev/sda2 rw').size).toBe(0);
  });

  it('uses the topmost of several mounts on one path', () => {
    const mounts = parseReadOnlyMounts([
      '30 28 8:2 / /mnt ro - squashfs /dev/sda2 ro',
      '31 30 8:3 / /mnt rw - ext4 /dev/sda3 rw',
    ].join('\n'));
    expect(mounts.size).toBe(0);
  });
});
