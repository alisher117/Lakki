/**
 * Russian interface strings: everything on the page that is not edited in Sanity.
 * Content editors change texts in the Studio; developers change these.
 */
export const ru = {
  meta: {
    title: "Lakki — груминг для кошек и собак",
    description: "Купание, стрижка и полный спа-день для кошек и собак — бережно, спокойно и без спешки.",
  },
  nav: {
    label: "Основное меню",
    footerLabel: "Меню в подвале",
    sectionsLabel: "Разделы",
    services: "Услуги",
    process: "Процесс",
    results: "Результаты",
    reviews: "Отзывы",
    contact: "Контакты",
    book: "Записаться",
    bookShort: "Запись",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    home: "Lakki — на главную",
  },
  pet: {
    sectionLabel: "Познакомьтесь с Лакки",
    canvasLabel: "3D-котик Лакки, который следит за курсором",
    statusLabel: "Как себя чувствует Лакки",
    actions: {
      pat: "Погладить",
      feed: "Покормить",
      play: "Поиграть",
      bath: "Искупать",
    },
    actionLabels: {
      pat: "Погладить Лакки",
      feed: "Покормить Лакки",
      play: "Поиграть с Лакки",
      bath: "Искупать Лакки",
    },
    stats: {
      happy: "Счастье",
      full: "Сытость",
      clean: "Свежесть",
    },
    moods: {
      happy: "Доволен",
      hungry: "Голоден",
      dirty: "Хочет в ванну",
      bored: "Скучает",
    },
    lines: {
      pat: ["Мррр…", "Почеши ещё, пожалуйста!", "Да, вот здесь!"],
      feed: ["Ням-ням-ням", "Рыбка? Моя любимая!", "Вкусно, спасибо!"],
      play: ["Ура-а!", "Ещё! Ещё!", "Догони меня!"],
      bath: ["Хмф… зато пахну чудесно", "Пушистый и свежий!", "Сколько пены!"],
    },
    hints: {
      hungry: "В животике урчит… может, рыбку?",
      dirty: "Мне бы искупаться…",
      bored: "Поиграй со мной?",
    },
  },
  services: {
    priceFrom: "от",
    book: "Записаться",
    show: "Показать услугу",
  },
  results: {
    previous: "Предыдущее фото",
    next: "Следующее фото",
    show: "Показать фото",
  },
  reviews: {
    show: "Показать отзыв",
  },
  booking: {
    petName: "Кличка питомца",
    petNamePlaceholder: "например, Каспер",
    petType: "Питомец",
    cat: "Кошка",
    dog: "Собака",
    service: "Услуга",
    serviceUnsure: "Пока не знаю",
    date: "Желаемая дата",
    phone: "Ваш телефон",
    submit: "Отправить заявку",
    sending: "Отправляем…",
    sentTitle: "Спасибо! Скоро свяжемся.",
    sentText: "Мы позвоним или напишем, чтобы подтвердить время.",
    again: "Записать ещё питомца",
    failed: "Не получилось отправить заявку. Попробуйте ещё раз или позвоните нам.",
    errors: {
      required: "Заполните это поле",
      tooLong: "Слишком длинно",
      invalidPhone: "Номер в формате +7 7XX XXX XX XX",
      pastDate: "Выберите сегодняшнюю или будущую дату",
      invalidDate: "Некорректная дата",
      invalidChoice: "Выберите вариант из списка",
    },
    contacts: {
      address: "Адрес",
      hours: "Часы работы",
      phone: "Телефон",
      instagram: "Instagram",
    },
    /** The Telegram message the staff get for a new request. */
    notice: {
      title: "🐾 Новая заявка",
      phone: "Телефон",
      noDate: "не выбрана",
      whatsapp: "Написать в WhatsApp",
      open: "Открыть в Studio",
    },
  },
} as const;

/** The shape every locale's dictionary must have (strings may differ, keys may not). */
type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly Widen<U>[] : { readonly [K in keyof T]: Widen<T[K]> };
export type Dictionary = Widen<typeof ru>;
