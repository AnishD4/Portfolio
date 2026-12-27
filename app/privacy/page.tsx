import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${SITE.name}'s portfolio handles contact-form messages, analytics and browser storage — what is collected, why, and how to have it deleted.`,
  alternates: { canonical: '/privacy' },
  openGraph: { title: `Privacy Policy | ${SITE.name}`, url: '/privacy' },
}

const UPDATED = 'November 29, 2026'

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 pt-36 sm:px-8">
      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ]}
      />
      <p className="meta">Legal</p>
      <h1 className="display mt-6 text-6xl text-paper md:text-8xl">Privacy Policy</h1>
      <p className="meta mt-6">Last updated {UPDATED}</p>

      <div className="mt-12 space-y-10 border-t border-rule pt-10 leading-relaxed text-paper/80 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:text-paper [&_a]:text-paper [&_a]:underline [&_a]:decoration-[var(--rule-strong)] [&_a]:underline-offset-4 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        <section>
          <h2>Summary</h2>
          <p className="mt-3">
            This is a personal portfolio. It does not sell, rent or share your personal information, does not run ads,
            and only collects what you choose to send through the contact form plus optional, anonymised usage analytics.
          </p>
        </section>

        <section>
          <h2>Contact form</h2>
          <p className="mt-3">When you send a message, the following is delivered to {SITE.name} by email:</p>
          <ul>
            <li>your name, email address, optional company, the subject you chose and your message;</li>
            <li>
              a temporary, in-memory record of your IP address used only for rate-limiting (to stop spam). It is not
              stored in a database.
            </li>
          </ul>
          <p className="mt-3">
            Messages are used solely to reply to you and are deleted from the inbox when no longer needed. They are
            transmitted through an email delivery provider acting on the site owner&apos;s behalf.
          </p>
        </section>

        <section>
          <h2>Analytics</h2>
          <p className="mt-3">
            If enabled, this site uses Google Analytics 4 with IP anonymisation to understand which pages are visited and
            how the site performs. Google may set cookies (such as <code>_ga</code>) for this. You can opt out with your
            browser&apos;s tracking protection, an ad/tracker blocker, or the{' '}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
              Google Analytics opt-out add-on
            </a>
            .
          </p>
        </section>

        <section>
          <h2>Browser storage</h2>
          <ul>
            <li>
              <strong className="text-white">sound-enabled</strong> (localStorage) — remembers whether you turned UI sounds
              on. It never leaves your device.
            </li>
          </ul>
        </section>

        <section>
          <h2>Hosting</h2>
          <p className="mt-3">
            The site is hosted on Vercel, which processes standard server logs (such as IP address, browser type and the
            page requested) to deliver and secure the site.
          </p>
        </section>

        <section>
          <h2>Children&apos;s privacy</h2>
          <p className="mt-3">
            The site is not directed at children under 13 and does not knowingly collect their personal information.
          </p>
        </section>

        <section>
          <h2>Your choices</h2>
          <p className="mt-3">
            To ask what information you have sent, or to have your messages deleted, email{' '}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Requests are handled promptly.
          </p>
        </section>

        <section>
          <h2>Changes</h2>
          <p className="mt-3">
            This policy may be updated as the site changes; the date above always reflects the latest version.
          </p>
        </section>
      </div>

      <p className="mt-10 text-sm text-white/50">
        Back to the <Link href="/" className="text-white/80 underline underline-offset-4 hover:text-white">portfolio</Link>{' '}
        or <Link href="/#contact" className="text-white/80 underline underline-offset-4 hover:text-white">get in touch</Link>.
      </p>
    </div>
  )
}
