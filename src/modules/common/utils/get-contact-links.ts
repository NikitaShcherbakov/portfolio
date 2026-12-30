import type { Contacts } from '@/content/schemas';

export type ContactId = keyof Contacts;

type ContactLink = {
  id: ContactId;
  href: string;
  isExternal: boolean;
};

const nonDialCharsPattern = /[^\d+]/g;
const leadingAtPattern = /^@/;

export function getContactLinks(contacts: Contacts): ContactLink[] {
  return [
    { id: 'email', href: `mailto:${contacts.email}`, isExternal: false },
    {
      id: 'phone',
      href: `tel:${contacts.phone.replace(nonDialCharsPattern, '')}`,
      isExternal: false,
    },
    {
      id: 'telegram',
      href: `https://t.me/${contacts.telegram.replace(leadingAtPattern, '')}`,
      isExternal: true,
    },
    { id: 'linkedin', href: contacts.linkedin, isExternal: true },
    {
      id: 'github',
      href: `https://github.com/${contacts.github}`,
      isExternal: true,
    },
  ];
}
