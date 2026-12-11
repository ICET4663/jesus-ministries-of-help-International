import Link from "next/link";
import { Emblem } from "@/components/site/logo";

export default function NotFound() {
  return (
    <section className="bg-sanctuary relative overflow-hidden text-cream-50">
      <div className="light-rays pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-page relative flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <Emblem className="mb-6 size-20" />
        <h1 className="text-4xl font-bold text-cream-50 sm:text-5xl">Page not found</h1>
        <p className="mt-4 max-w-xl text-lg text-cream-100/85">
          The page you are looking for may have moved. Let us help you find your way.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn-gold">
            Go to the home page
          </Link>
          <Link href="/search" className="btn-outline-light">
            Search the website
          </Link>
        </div>
      </div>
    </section>
  );
}
