import { NextStudio } from "next-sanity/studio";
import { isSanityConfigured } from "@/sanity/env";
import config from "../../../../sanity.config";

export { metadata, viewport } from "next-sanity/studio";

/** The embedded Sanity Studio at /studio, or setup steps until a project ID is configured. */
export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-160 flex-col justify-center gap-4 p-8 font-sans text-ink">
        <h1 className="font-display text-h2-sm font-bold">Sanity ещё не подключён</h1>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-body">
          <li>
            Создайте проект: <code>npx sanity@latest init --env .env.local</code> или на sanity.io/manage.
          </li>
          <li>
            Укажите <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> в <code>.env.local</code> (пример в <code>.env.example</code>).
          </li>
          <li>
            Добавьте <code>http://localhost:3000</code> в CORS origins проекта (с credentials).
          </li>
          <li>
            Перенесите стартовый контент: <code>npm run seed</code>.
          </li>
        </ol>
      </main>
    );
  }
  return <NextStudio config={config} />;
}
