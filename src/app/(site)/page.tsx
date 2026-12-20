import { getHomeContent } from "@/content";
import { defaultLocale, getDictionary } from "@/i18n";
import { PetHero } from "@/pet/PetHero";
import { BookingSection, ProcessSection, ResultsSection, ReviewsSection, ServicesSection, SiteFooter } from "@/ui/sections";
import { SiteHeader } from "@/ui/SiteHeader";

export default async function HomePage() {
  const locale = defaultLocale;
  const [{ site, page }, dict] = [await getHomeContent(locale), getDictionary(locale)];

  return (
    <>
      <SiteHeader brandName={site.brandName} dict={dict.nav} />
      <main id="top">
        <PetHero hero={page.hero} pet={page.pet} dict={dict} />
        <ServicesSection services={page.services} dict={dict.services} />
        <ProcessSection process={page.process} />
        <ResultsSection results={page.results} dict={dict.results} />
        <ReviewsSection reviews={page.reviews} dict={dict.reviews} />
        <BookingSection booking={page.booking} site={site} services={page.services.items.map((s) => s.title)} dict={dict.booking} />
      </main>
      <SiteFooter site={site} nav={dict.nav} />
    </>
  );
}
