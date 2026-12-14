import { dashboardCard } from './dashboard-card.js';

export const INBOXES = Object.freeze([
    ['Gmail', 'https://mail.google.com/'],
    ['Outlook / Hotmail', 'https://outlook.live.com/mail/'],
    ['Outlook Work / School', 'https://outlook.office.com/mail/'],
    ['Yahoo Mail', 'https://mail.yahoo.com/'],
    ['Proton Mail', 'https://mail.proton.me/']
]);

export const InboxLinksWidget = {
    id: 'inbox-links',
    name: 'Inbox Shortcuts',
    description: 'Open your mail provider in a new tab. No mailbox access or sign-in inside BlankTab.',
    icon: '✉️',
    render() {
        const root = dashboardCard('Inbox Shortcuts', 'inbox-links-widget');
        const hint = document.createElement('p');
        hint.className = 'dashboard-status';
        hint.textContent = 'Opens the provider in a new tab. BlankTab cannot read your mail.';
        const links = document.createElement('ul');
        links.className = 'dashboard-list inbox-link-list';
        for (const [name, href] of INBOXES) {
            const row = document.createElement('li');
            const anchor = document.createElement('a');
            anchor.href = href;
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
            anchor.textContent = name;
            row.append(anchor);
            links.append(row);
        }
        root.append(hint, links);
        return root;
    }
};
