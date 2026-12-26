import { Mail } from 'lucide-react';
import { LEGAL_CONTENT } from '../data/legal';
import { Card } from '../ui';

export const AboutView = () => (
  <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6 lg:py-16">
    <header className="space-y-4">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{LEGAL_CONTENT.about.title}</h1>
      <p className="text-lg text-muted">{LEGAL_CONTENT.about.intro}</p>
    </header>
    <div className="space-y-6">
      {LEGAL_CONTENT.about.sections.map((section) => (
        <Card key={section.heading} as="section" className="space-y-2 p-6">
          <h2 className="text-xl font-bold">{section.heading}</h2>
          <p className="text-muted">{section.content}</p>
        </Card>
      ))}
    </div>
  </div>
);

export const ContactView = () => (
  <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6 lg:py-16">
    <header className="space-y-4">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{LEGAL_CONTENT.contact.title}</h1>
      <p className="text-lg text-muted">{LEGAL_CONTENT.contact.intro}</p>
    </header>
    <Card tone="sun" className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-btn border-[3px] border-ink bg-card">
          <Mail className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="font-bold">Email us</p>
          <p className="text-sm">Support, feedback and partnerships all go to one inbox.</p>
        </div>
      </div>
      <a
        href={`mailto:${LEGAL_CONTENT.footer.email}`}
        className="inline-flex min-h-11 items-center rounded-btn border-[3px] border-ink bg-card px-4 font-bold shadow-brutal-sm hover:bg-paper"
      >
        {LEGAL_CONTENT.footer.email}
      </a>
    </Card>
    <ul className="grid gap-4 sm:grid-cols-3">
      {LEGAL_CONTENT.contact.channels.map((channel) => (
        <li key={channel.type}>
          <Card tone="paper" className="h-full space-y-2 p-5">
            <h2 className="font-bold">{channel.type}</h2>
            <p className="text-sm text-muted">{channel.description}</p>
          </Card>
        </li>
      ))}
    </ul>
  </div>
);
