import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="bg-sanctuary flex min-h-dvh flex-col items-center justify-center px-6 text-center text-cream-50">
      <p className="eyebrow mb-4 text-gold-400">House of Help</p>
      <h1 className="text-4xl font-bold text-cream-50 sm:text-5xl">Page not found</h1>
      <p className="mt-4 max-w-xl text-lg text-cream-100/85">The page you are looking for may have moved.</p>
      <Link href="/" className="btn-gold mt-8">
        Go to the home page
      </Link>
    </main>
  );
}
