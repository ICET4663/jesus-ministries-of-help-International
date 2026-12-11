import type { Metadata } from "next";
import { Images } from "lucide-react";
import { EmptyState, PageHero } from "@/components/site/ui";
import { getGallery } from "@/lib/data";
import { GalleryGrid } from "./gallery-grid";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from church services, worship, conventions, special programmes, outreach and celebrations at House of Help.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const images = await getGallery();
  return (
    <>
      <PageHero eyebrow="Gallery" title="Moments of Grace" description="Services, worship, conventions, outreach and celebrations." />
      <section className="py-16 sm:py-24">
        <div className="container-page">
          {images.length === 0 ? (
            <EmptyState title="Photos coming soon" icon={<Images className="size-8" />}>
              Pictures from our services and programmes will be shared here.
            </EmptyState>
          ) : (
            <GalleryGrid images={images} />
          )}
        </div>
      </section>
    </>
  );
}
