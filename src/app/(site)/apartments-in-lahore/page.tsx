import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import LandingPageView from "@/components/LandingPageView";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("/apartments-in-lahore");
}

export const revalidate = 60;

export default function Page() {
  return <LandingPageView page="lahore" />;
}
