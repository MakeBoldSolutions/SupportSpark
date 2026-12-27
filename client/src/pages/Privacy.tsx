import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-4xl font-serif font-bold text-primary mb-4">Privacy</h1>
        <p className="text-lg text-stone-700 mb-8">
          What you write here is for you and the people you invite. We do not sell it, show ads or
          use it for marketing.
        </p>
        <div className="space-y-8 text-stone-700 leading-relaxed">
          <Section title="SupportSpark is not for emergencies">
            <p>
              Nobody watches this site around the clock. If you or someone else is in danger, call
              your local emergency number.
            </p>
          </Section>
          <Section title="Who can read what you write">
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Your updates, pictures and their replies can be read by you and by everyone who
                accepted your invitation. People you invite see your name and email address.
              </li>
              <li>
                When you reply to someone, everyone who supports that person can read your reply.
              </li>
              <li>
                If you remove a supporter, they can no longer open your updates. They may already
                have copied something.
              </li>
              <li>
                Administrators see names, email addresses and messages that were reported. The site
                gives them no way to browse updates, but the people who run the server could read
                its database.
              </li>
            </ul>
          </Section>
          <Section title="What we keep">
            <ul className="list-disc pl-6 space-y-2">
              <li>Your name, email address and a scrambled form of your password.</li>
              <li>Your updates, replies, pictures and invitations.</li>
              <li>
                One cookie that keeps you signed in for up to 30 days. It is not used to follow you.
              </li>
              <li>Technical logs, which can include your internet address.</li>
            </ul>
            <p className="mt-3">
              Photos are redrawn before they are sent, which removes the place and time that phones
              store in them. GIF pictures are sent unchanged.
            </p>
          </Section>
          <Section title="Other companies involved">
            <p>
              GitHub and Cloudflare deliver this site and Google provides its fonts. They see your
              internet address. The server is hosted on Microsoft Azure.
            </p>
          </Section>
          <Section title="Deleting">
            <p>
              You can delete an update or a reply at any time. Deleting your account, on the Account
              page, deletes everything you wrote. Backup copies last until they are replaced, and a
              reported message is kept until an administrator has dealt with the report.
            </p>
          </Section>
          <Section title="The demo">
            <p>
              The people in the demo are made up. What you add there stays in your browser and is
              never sent to us.
            </p>
          </Section>
          <Section title="Questions">
            <p>
              Contact us through{" "}
              <a href="https://makeboldsolutions.com" className="text-primary underline">
                Make Bold Solutions
              </a>
              .
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-serif font-semibold text-stone-900 mb-3">{title}</h2>
      {children}
    </section>
  );
}
