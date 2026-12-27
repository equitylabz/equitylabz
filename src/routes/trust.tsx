import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, PrivacyContact, Section } from "@/components/app/LegalPage";
import { HOSTING_LOCATION } from "@/lib/legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/trust")({
  staticData: { sitemap: true },
  head: () => pageHead("Trust & safety", "How Equitylabz protects student information: what is in place today and what is not yet.", "/trust"),
  component: TrustPage,
});

function TrustPage() {
  return (
    <LegalPage title="Trust & safety" intro="A plain summary for school leaders and IT staff: what is in place today, and what is not yet.">
      <Section title="Kept to a minimum">
        <ul>
          <li>Students are identified by an email address and a handle. No real names, dates of birth, phone numbers or addresses are requested.</li>
          <li>No advertising, no sale of information and no real money.</li>
          <li>Rankings and evidence exports use handles.</li>
        </ul>
      </Section>
      <Section title="School-managed access">
        <ul>
          <li>Public sign-up is closed. Teachers create student accounts for their own classes.</li>
          <li>Teachers request access and nothing unlocks until an administrator approves.</li>
          <li>Students must replace their temporary password before they can use the simulation.</li>
          <li>Passwords found in known breach lists are refused.</li>
        </ul>
      </Section>
      <Section title="Who can see what">
        <ul>
          <li>Students see only their own records.</li>
          <li>Teachers see only students in classes they own.</li>
          <li>These limits are enforced where the data is stored, not only on the screen.</li>
        </ul>
      </Section>
      <Section title="Where data is kept">
        <p>Account and learning data are stored and processed on servers in {HOSTING_LOCATION}. Connections to the site are encrypted.</p>
      </Section>
      <Section title="Services we rely on">
        <ul>
          <li>Lovable: site hosting, database, sign-in, sign-in emails and cookie-free visit statistics.</li>
          <li>Google Fonts: typefaces loaded by the browser.</li>
          <li>End-of-day market data and AI-written news summaries, which receive no student information.</li>
        </ul>
      </Section>
      <Section title="Not yet in place">
        <ul>
          <li>Australian data hosting.</li>
          <li>Verified parent or guardian consent inside the app. Schools collect consent under their own process.</li>
          <li>ST4S: Equitylabz has not been assessed under the Safer Technologies 4 Schools framework.</li>
          <li>ASIC: no review by the Australian Securities and Investments Commission has taken place. Equitylabz provides general education, not financial advice.</li>
          <li>University recognition of Equitylabz learning records is unconfirmed.</li>
        </ul>
      </Section>
      <Section title="Reporting a concern">
        <p>Report a privacy or security concern to <PrivacyContact />. More detail is in the <Link to="/privacy">privacy policy</Link> and the <Link to="/collection-notice">collection notice</Link>.</p>
      </Section>
    </LegalPage>
  );
}
