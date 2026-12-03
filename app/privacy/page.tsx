import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Privacy | ${SITE.name}`,
  description: `How ${SITE.company} handles the photos and data you upload to ${SITE.name}.`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <LegalPage title="Privacy">
      <p>
        {SITE.company} operates {SITE.name}. This page will explain what we collect, why, and the choices you have. It is a placeholder
        and must be replaced with a reviewed policy before launch.
      </p>
      <h2>Photos you upload</h2>
      <p>Your photos are used only to create your ads. They are not used to promote anyone else.</p>
      <h2>Account data</h2>
      <p>We keep the details needed to run your account and billing.</p>
    </LegalPage>
  );
}
