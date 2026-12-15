import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import LandingPageView from "@/components/LandingPageView";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/apartments-for-overseas-pakistanis-lahore");
}

export const revalidate = 60;

export default function Page() {
  return <LandingPageView page="overseas" />;
}
