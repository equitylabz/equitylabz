import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, PrivacyContact, Section } from "@/components/app/LegalPage";
import { OPERATOR_NAME } from "@/lib/legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => pageHead("Terms of use", "The rules for using the Equitylabz classroom simulation.", "/terms"),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Terms of use" intro="These terms apply to everyone who uses Equitylabz: students, teachers and guests exploring the demo.">
      <Section title="What Equitylabz is">
        <p>Equitylabz is an educational simulation operated by {OPERATOR_NAME}. All money is virtual. Nothing can be bought, sold, deposited or withdrawn, and no real brokerage account is involved.</p>
      </Section>
      <Section title="Not financial advice">
        <p>Everything here is general information for learning. It is not financial product advice and does not consider anyone's personal circumstances. Market information is end-of-day, may be delayed, incomplete or sample data, and must not be relied on for real investment decisions.</p>
      </Section>
      <Section title="Accounts">
        <ul>
          <li>Student accounts are created by a teacher. Students cannot register themselves.</li>
          <li>Teacher access is approved by the Equitylabz administrator.</li>
          <li>Keep your password private and change a temporary password at first sign-in.</li>
          <li>Tell your teacher, or us, if you think someone else has used your account.</li>
        </ul>
      </Section>
      <Section title="Using it fairly">
        <ul>
          <li>Use a handle that is not your real name and is respectful.</li>
          <li>Do not put personal details about yourself or others in written answers.</li>
          <li>Do not try to reach another person's account or records, or disrupt the service.</li>
          <li>Write your own reasons and reflections.</li>
        </ul>
        <p>A school or the administrator may suspend an account that breaks these rules.</p>
      </Section>
      <Section title="Learning records and recognition">
        <p>XP, rankings, score cards and the completion certificate are Equitylabz learning records. They are not a formal qualification.</p>
      </Section>
      <Section title="Our content">
        <p>The lessons, illustrations and software belong to {OPERATOR_NAME} or its licensors. Schools may use them for classroom teaching. What you write remains yours; you allow us to store and show it to you and your teacher so the service can work.</p>
      </Section>
      <Section title="Availability and responsibility">
        <p>We aim to keep the service available and accurate but cannot promise it will be uninterrupted or error-free. Nothing in these terms removes rights you have under the Australian Consumer Law. Beyond those rights, we are not responsible for decisions made using the simulation.</p>
      </Section>
      <Section title="Privacy">
        <p>The <Link to="/privacy">privacy policy</Link> explains how personal information is handled.</p>
      </Section>
      <Section title="Changes and contact">
        <p>We may update these terms and will show the new date at the top. These terms are governed by the laws of Queensland, Australia. Contact: <PrivacyContact /></p>
      </Section>
    </LegalPage>
  );
}
