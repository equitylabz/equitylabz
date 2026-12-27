import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, PrivacyContact, Section } from "@/components/app/LegalPage";
import { HOSTING_LOCATION, OPERATOR_NAME } from "@/lib/legal";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => pageHead("Privacy policy", "What Equitylabz collects about students and teachers, why, where it is stored and who can see it.", "/privacy"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" intro="Equitylabz is a classroom simulation for learning about money and markets. This policy explains, in plain words, what we collect, why, where it is kept and who can see it.">
      <Section title="Who we are">
        <p>{OPERATOR_NAME} operates this service for Australian high schools. Schools decide which students and teachers receive an account. We handle personal information in line with the Australian Privacy Principles.</p>
      </Section>
      <Section title="What we collect">
        <ul>
          <li><strong>Students:</strong> the email address the teacher enters, a handle (a display nickname), class membership and year level.</li>
          <li><strong>Learning records:</strong> lesson and quiz results, XP, practice trades with the written reasons, watchlist reasons, weekly reviews and competition defenses.</li>
          <li><strong>Teachers:</strong> school email, handle, school name, the access request and the administrator's decision.</li>
          <li><strong>Sign-in details:</strong> a protected form of the password and sign-in times. We cannot read passwords.</li>
        </ul>
        <p>We do not ask for real student names, dates of birth, phone numbers, home addresses or payment details. Students should not put personal details in handles or written answers. A handle is a pseudonym, not a guarantee of anonymity, and an email address is personal information.</p>
      </Section>
      <Section title="Why we collect it">
        <ul>
          <li>To sign people in and keep each account separate.</li>
          <li>To save learning progress so it follows a student across devices.</li>
          <li>To show a teacher the progress, practice portfolio and reasoning of students in their own classes.</li>
          <li>To approve teachers before classroom tools unlock.</li>
        </ul>
        <p>We do not sell personal information, show advertising or use student information for marketing. All trading uses virtual money; no real financial account is involved.</p>
      </Section>
      <Section title="Who can see it">
        <ul>
          <li>A student sees their own records.</li>
          <li>A teacher sees the records of students in classes they own, and can reset those students' passwords.</li>
          <li>The Equitylabz administrator sees teacher access requests and can support accounts.</li>
          <li>Class rankings show handles, not names or emails.</li>
        </ul>
      </Section>
      <Section title="Where it is stored">
        <p>Account and learning data are stored and processed on servers in {HOSTING_LOCATION}. This is outside Australia. Australian data hosting is not currently available.</p>
      </Section>
      <Section title="Services that help us run Equitylabz">
        <ul>
          <li><strong>Lovable</strong> hosts the site and provides the database and sign-in. Sign-in keeps you signed in by saving a session in your browser's storage. Sign-in emails, such as password resets, are sent through it.</li>
          <li><strong>Google Fonts</strong> supplies the typefaces. Your browser requests them from Google, which receives your IP address and browser details.</li>
          <li><strong>Market information</strong> is end-of-day data gathered by an automated workflow. News summaries are written with an AI model from published news only. No student information is sent to either.</li>
        </ul>
      </Section>
      <Section title="Stored in your browser">
        <p>We set no advertising or tracking cookies. Your browser's storage keeps your light or dark setting, the last market close, a copy of your progress so the app works between saves, and your trade reflections.</p>
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
      </Section>
      <Section title="Visit statistics">
        <p>We use Lovable's visitor analytics. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
        <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year.</p>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
      </Section>
      <Section title="How long we keep it">
        <p>We keep account and learning records while the account is in use by the school. A school, teacher, student or guardian can ask us to correct or delete an account, and we will act on a verified request.</p>
      </Section>
      <Section title="Your choices and how to complain">
        <p>To see, correct or delete information, or to raise a concern, write to <PrivacyContact />. Students should ask their teacher first. If you are not satisfied with our answer, you can contact the Office of the Australian Information Commissioner at <a href="https://www.oaic.gov.au" target="_blank" rel="noreferrer">oaic.gov.au</a>.</p>
      </Section>
      <Section title="Changes">
        <p>We will update this page when what we collect or how we handle it changes, and show the new date at the top.</p>
      </Section>
    </LegalPage>
  );
}
