import type { Metadata } from "next";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import Hero from "@/components/Hero";
import AboutBento from "@/components/AboutBento";
import Facilities from "@/components/Facilities";
import JourneyMask from "@/components/JourneyMask";
import PlanFinder from "@/components/PlanFinder";
import ClubTimings from "@/components/ClubTimings";
import GalleryCarousel from "@/components/GalleryCarousel";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";
import { SITE_CONFIG } from "@/lib/business-config";

export const metadata: Metadata = {
  title: {
    absolute: "Vortex Fitness Club | Gym & Fitness Center in Banasree, Rampura",
  },
  description:
    "Vortex Fitness Club in Banasree, Rampura offers modern strength equipment, dedicated female workout hours, aerobics & Zumba classes, and sauna recovery.",
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  // Verified business details only.
  // Note: Per Google guidelines on self-serving reviews, aggregateRating/review markup is strictly omitted from LocalBusiness/ExerciseGym schemas.
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    "@id": `${SITE_CONFIG.url}/#gym`,
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    logo: `${SITE_CONFIG.url}/assets/logo.png`,
    image: `${SITE_CONFIG.url}/assets/og-image.jpg`,
    description: SITE_CONFIG.description,
    telephone: SITE_CONFIG.contact.phoneE164,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Saturday",
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
        ],
        opens: "07:00",
        closes: "23:00",
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE_CONFIG.contact.address.street,
      addressLocality: SITE_CONFIG.contact.address.locality,
      postalCode: SITE_CONFIG.contact.address.postalCode,
      addressRegion: SITE_CONFIG.contact.address.city,
      addressCountry: SITE_CONFIG.contact.address.countryCode,
    },
    hasMap: SITE_CONFIG.googleBusinessProfile.shareUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <ScrollProgressBar />
      <main className="min-h-screen bg-white flex flex-col justify-between">
        <Hero />
        <AboutBento />
        <Facilities />
        <JourneyMask />
        <JourneyMask
          id="skinny-to-fit"
          eyebrow="The Transformation"
          titlePrefix="Skinny"
          titleHighlight="To Fit"
          titleSuffix="Journey"
          direction="rtl"
          beforeImage="/assets/skinny-before.png"
          beforeAlt="Before muscle-building transformation - skinny frame lifting dumbbells"
          beforeBg="#B5CBF2"
          beforeLabel="Building mass & raw strength"
          afterImage="/assets/skinny-after.png"
          afterAlt="After muscle-building transformation - muscular and confident physique"
          afterBg="#FCDFBF"
          afterLabel="Muscular, defined & confident"
          fallbackDescription="Structured strength training and progressive overload build lean muscle, power, and confidence."
        />
        <PlanFinder />
        <ClubTimings />
        <GalleryCarousel />
        <Pricing />
        <Footer />
      </main>
    </>
  );
}
