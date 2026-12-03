import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Terms | ${SITE.name}`,
  description: `Terms of use for ${SITE.name} by ${SITE.company}.`,
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <LegalPage title="Terms">
      <p>
        These terms will govern your use of {SITE.name}. This page is a placeholder and must be replaced with reviewed terms before
        launch.
      </p>
      <h2>Your ads</h2>
      <p>You own the ads you create and may use them commercially.</p>
      <h2>Plans and cancellation</h2>
      <p>You can cancel anytime. Your plan stays active until the end of the billing period.</p>
    </LegalPage>
  );
}
