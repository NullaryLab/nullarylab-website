import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ArchitectureBento from "@/components/ArchitectureBento";
import OpenSource from "@/components/OpenSource";
import ResearchIndex from "@/components/ResearchIndex";
import InquirySection from "@/components/InquirySection";
import Footer from "@/components/Footer";
import {
  getSiteConfig,
  getPublishedResearchNotes,
  getOssRoadmap,
  configValue,
} from "@/lib/data";
import { fetchOrgRepos } from "@/lib/github";

export default async function HomePage() {
  const [config, notes, roadmap, gh] = await Promise.all([
    getSiteConfig(),
    getPublishedResearchNotes(),
    getOssRoadmap(),
    fetchOrgRepos(),
  ]);

  const telemetry = configValue(
    config,
    "core_status",
    "CORE: ACTIVE // OSS: PUBLIC",
  );

  return (
    <>
      <Navbar telemetry={telemetry} />
      <main>
        <Hero />
        <ArchitectureBento />
        <OpenSource repos={gh.repos} roadmap={roadmap} />
        <ResearchIndex notes={notes} />
        <InquirySection />
      </main>
      <Footer />
    </>
  );
}