import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, PrivacyContact, Section } from "@/components/app/LegalPage";
import { HOSTING_LOCATION, OPERATOR_NAME } from "@/lib/legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/collection-notice")({
  staticData: { sitemap: true },
  head: () => pageHead("Collection notice", "A short notice for students, families and teachers about the information Equitylabz collects.", "/collection-notice"),
  component: CollectionNoticePage,
});

function CollectionNoticePage() {
  return (
    <LegalPage title="Collection notice" intro="A short notice for students, parents, guardians and teachers. Schools can share it before accounts are created.">
      <Section title="Who is collecting">
        <p>{OPERATOR_NAME}, which provides this financial literacy simulation to your school.</p>
      </Section>
      <Section title="What is collected and how">
        <ul>
          <li>Your teacher enters your email address and a handle (a nickname) to create your account.</li>
          <li>As you use the simulation it records your lesson results, XP, practice trades and the reasons you write.</li>
          <li>Teachers provide their school email, a handle and their school's name when they request access.</li>
        </ul>
        <p>We do not collect real student names, dates of birth, phone numbers or home addresses.</p>
      </Section>
      <Section title="Why">
        <p>To sign you in, save your progress and let your teacher follow the learning of their own classes. Without an email address an account cannot be created; the open demo can be explored without one.</p>
      </Section>
      <Section title="Who it is shared with">
        <p>Your teacher and the Equitylabz administrator. It is not sold and is not used for advertising. The service providers that host and run the site are listed in the <Link to="/privacy">privacy policy</Link>.</p>
      </Section>
      <Section title="Stored overseas">
        <p>Information is stored and processed on servers in {HOSTING_LOCATION}, outside Australia.</p>
      </Section>
      <Section title="Access, correction and complaints">
        <p>The <Link to="/privacy">privacy policy</Link> explains how to see, correct or delete your information and how to complain. Contact: <PrivacyContact /></p>
      </Section>
    </LegalPage>
  );
}
