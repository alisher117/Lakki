import { bookingRequest } from "./booking-request";
import { homePage } from "./home-page";
import { review } from "./review";
import { service } from "./service";
import { siteSettings } from "./site-settings";

export const schemaTypes = [siteSettings, homePage, service, review, bookingRequest];

/** One document per locale; their ids are `<type>-<locale>` (see scripts/seed.mts). */
export const singletonTypes = new Set(["siteSettings", "homePage"]);
