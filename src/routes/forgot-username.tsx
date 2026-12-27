import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthCard } from "@/components/app/AuthCard";

export const Route = createFileRoute("/forgot-username")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, follow" },
      { title: "Forgot your username — Equitylabz" },
      { name: "description", content: "How to find the email you use to sign in to Equitylabz." },
      { property: "og:title", content: "Forgot your username — Equitylabz" },
      { property: "og:description", content: "How to find the email you use to sign in to Equitylabz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ForgotUsername,
});

function ForgotUsername() {
  return (
    <AuthCard title="Forgot your username?" subtitle="Your username is the email you signed up with.">
      <ol className="list-decimal space-y-3 pl-5 text-sm text-foreground">
        <li>Try your school email first, then any personal email you might have used.</li>
        <li>Search your inbox for "Equitylabz" to find your confirmation email.</li>
        <li>Still stuck? Ask your teacher. They can see the email linked to your handle in the Teacherboard.</li>
      </ol>
      <div className="mt-5 flex gap-4 text-sm">
        <Link to="/auth" className="font-medium text-primary">Back to sign in</Link>
        <Link to="/forgot-password" className="text-muted-foreground">Reset password</Link>
      </div>
    </AuthCard>
  );
}
