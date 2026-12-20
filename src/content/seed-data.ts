import type { Locale } from "@/i18n";
import type { HomeContent } from "./model";

/**
 * Starter content from the Lakki design, in Russian.
 * The seed content source renders it until Sanity is set up, and `npm run seed` copies it into Sanity.
 * Bracketed values are placeholders for the salon's real details.
 */
const ru: HomeContent = {
  site: {
    brandName: "Lakki",
    contact: {
      address: "[УЛИЦА, ГОРОД]",
      hours: "[ПН–ВС, 10:00–20:00]",
      phone: "[+7 7XX XXX XX XX]",
      instagram: "[@lakki.grooming]",
    },
    footerNote: "© 2026 Lakki — груминг для питомцев",
  },
  page: {
    hero: {
      eyebrow: "Груминг для кошек и собак",
      title: "Груминг, нежный как объятия",
      lead: "Купание, стрижка и полный спа-день для кошек и собак — бережно, спокойно и без спешки.",
      primaryCta: { label: "Записаться", href: "#book" },
      secondaryCta: { label: "Наши услуги", href: "#services" },
    },
    pet: { name: "Лакки", greeting: "Привет! Я Лакки. Погладь меня!" },
    services: {
      title: "Наши услуги",
      intro: "Каждый визит начинается с короткого осмотра — так уход подходит и шерсти, и характеру питомца.",
      items: [
        {
          id: "service-full-grooming",
          title: "Полный груминг",
          description: "Купание, сушка, стрижка, когти и уши — настоящий спа-день.",
          priceFrom: "[ЦЕНА]",
          duration: "[ВРЕМЯ]",
          image: { url: "/images/services/full-grooming.jpg", alt: "Белая персидская кошка после полного груминга", width: 733, height: 1100 },
        },
        {
          id: "service-bath-brush",
          title: "Купание и вычёсывание",
          description: "Глубокое очищение, кондиционер, сушка и тщательное вычёсывание.",
          priceFrom: "[ЦЕНА]",
          duration: "[ВРЕМЯ]",
          image: { url: "/images/services/bath-brush.jpg", alt: "Грумер вычёсывает серую кошку", width: 733, height: 1100 },
        },
        {
          id: "service-trim-styling",
          title: "Стрижка и укладка",
          description: "Породная или авторская стрижка, аккуратные лапы и мордочка, финальные штрихи.",
          priceFrom: "[ЦЕНА]",
          duration: "[ВРЕМЯ]",
          image: { url: "/images/services/trim-styling.jpg", alt: "Шпица сушат феном и укладывают шерсть", width: 733, height: 1100 },
        },
      ],
    },
    process: {
      title: "Как проходит груминг",
      lead: "Каждый шаг продуман так, чтобы груминг был бережным, спокойным и внимательным — безопасным, комфортным и приятным для каждого питомца.",
      image: { url: "/images/process/curlers-cat.jpg", alt: "Чёрно-белая кошка с бигуди на розовом пьедестале", width: 900, height: 900 },
      steps: [
        { title: "Знакомство и осмотр", description: "Знакомимся с питомцем, проверяем шерсть и кожу и вместе с вами выбираем образ." },
        { title: "Бережное купание и уход", description: "Тёплая вода, шампунь под тип шерсти и спокойный, неторопливый темп." },
        { title: "Сушка, вычёсывание и стрижка", description: "Аккуратная сушка, полное вычёсывание и стрижка, о которой вы попросили." },
        { title: "Финальные штрихи и проверка", description: "Последние детали и проверка, что питомцу комфортно и он доволен." },
      ],
    },
    results: {
      title: "Результаты груминга",
      subtitle: "Посмотрите, как меняются питомцы до и после груминга",
      photos: [
        { url: "/images/results/toy-car.jpg", alt: "Две ухоженные собаки и кошка в игрушечной машине", width: 733, height: 1100 },
        { url: "/images/results/grooming-table.jpg", alt: "Пушистая кошка на столе для груминга", width: 736, height: 1051 },
        { url: "/images/results/towel-cat.jpg", alt: "Кошка в полотенце после купания", width: 733, height: 1100 },
        { url: "/images/results/doodle-trim.jpg", alt: "Дудлю подравнивают шерсть на мордочке", width: 733, height: 1100 },
        { url: "/images/services/full-grooming.jpg", alt: "Белая персидская кошка после груминга", width: 733, height: 1100 },
        { url: "/images/services/bath-brush.jpg", alt: "Грумер вычёсывает серую кошку", width: 733, height: 1100 },
      ],
    },
    reviews: {
      title: "Что говорят клиенты",
      items: [1, 2, 3].map((n) => ({
        id: `review-placeholder-${n}`,
        quote: "[Отзыв клиента — 1–3 предложения о том, как питомец чувствовал себя после визита.]",
        clientName: "[Имя клиента]",
        petDescription: "[Кличка, порода]",
        avatar: null,
      })),
    },
    booking: {
      title: "Записаться на груминг",
      lead: "Расскажите о питомце — мы позвоним или напишем, чтобы подтвердить время.",
    },
  },
};

export const seedContent: Record<Locale, HomeContent> = { ru };
