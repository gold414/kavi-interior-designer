import { redirect } from "@/i18n/navigation";

export default async function GalleryRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  redirect({ href: "/projects", locale: (await params).locale });
}
