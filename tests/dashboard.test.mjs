import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { clockFormatter } from '../js/widgets/world-clock.js';
import { daysUntil } from '../js/widgets/countdown.js';
import { INBOXES } from '../js/widgets/inbox-links.js';

function offset(zone, instant) {
    return clockFormatter(zone).formatToParts(new Date(instant))
        .find(p => p.type === 'timeZoneName').value;
}

test('World Clock handles Kathmandu fractional offsets and Halifax daylight saving', () => {
    for (const date of ['2026-01-01T12:00:00Z', '2026-07-01T12:00:00Z']) {
        assert.match(offset('Asia/Kathmandu', date), /\+5:45$/);
    }
    assert.match(offset('America/Halifax', '2026-01-01T12:00:00Z'), /-4$/);
    assert.match(offset('America/Halifax', '2026-07-01T12:00:00Z'), /-3$/);
    assert.equal(clockFormatter('invalid/example'), undefined);
});

test('Countdown uses calendar days across clock changes and rejects invalid dates', () => {
    assert.equal(daysUntil('2026-03-09', new Date(2026, 2, 7, 23, 59)), 2);
    assert.equal(daysUntil('2026-03-09', new Date(2026, 2, 9, 23, 59)), 0);
    assert.equal(daysUntil('2026-03-09', new Date(2026, 2, 10)), -1);
    assert.equal(daysUntil('2026-02-30', new Date(2026, 1, 1)), null);
    assert.equal(daysUntil('2026-2-03', new Date(2026, 1, 1)), null);
});

test('Inbox shortcuts are provider-owned HTTPS links without mailbox permissions', async () => {
    assert.deepEqual(INBOXES.map(([, href]) => new URL(href).origin), [
        'https://mail.google.com', 'https://outlook.live.com', 'https://outlook.office.com',
        'https://mail.yahoo.com', 'https://mail.proton.me'
    ]);
    const manifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
    assert.deepEqual(manifest.permissions, ['storage']);
    for (const [, href] of INBOXES) {
        assert.ok(!manifest.host_permissions.includes(new URL(href).origin + '/*'));
    }
});
