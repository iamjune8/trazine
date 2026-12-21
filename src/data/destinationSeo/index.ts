import type { DestinationSeo } from "./types";
import { europe } from "./europe";
import { vietnam } from "./vietnam";
import { dubai } from "./dubai";
import { thailand } from "./thailand";
import { singapore } from "./singapore";
import { kenya } from "./kenya";
import { kazakhstan } from "./kazakhstan";
import { saudiArabia } from "./saudiArabia";
import { japan } from "./japan";
import { sriLanka } from "./sriLanka";
import { nepal } from "./nepal";
import { malaysia } from "./malaysia";

export type { DestinationSeo, SeoSection, SeoItem, SeoLink } from "./types";

const seoBySlug: Readonly<Record<string, DestinationSeo>> = {
  europe,
  vietnam,
  dubai,
  thailand,
  singapore,
  kenya,
  kazakhstan,
  "saudi-arabia": saudiArabia,
  japan,
  "sri-lanka": sriLanka,
  nepal,
  malaysia,
};

export function getDestinationSeo(slug: string): DestinationSeo | undefined {
  return seoBySlug[slug];
}
