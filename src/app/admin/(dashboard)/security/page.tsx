import SecurityPhotosForm from "@/components/admin/SecurityPhotosForm";
import { securityServices } from "@/data/security";
import { getSecurityPhotos } from "@/db/queries";

export const metadata = { title: "Security" };
export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const photos = await getSecurityPhotos();

  const services = securityServices.map((s) => ({
    slug: s.slug,
    name: s.name,
    description: s.description,
    image: photos[s.slug] ?? "",
  }));

  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">Security</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink/55">
        Photos for the three security services. The wording on the page is fixed — tell
        your developer if it needs changing.
      </p>

      <div className="mt-6">
        <SecurityPhotosForm services={services} />
      </div>
    </>
  );
}
