import { AUDIT_META } from './audit.ts'
import { DOCK_META } from './dock.ts'
import { CASE_STUDIES, CLIENTS, HOME_META, getMosaicCells } from './home.ts'
import { getWritings } from './writings.ts'

export type {
  Locale,
  MosaicArtwork,
  MosaicCell,
  WorkCaseStudy,
  WritingArticle,
  WritingSection,
} from './types.ts'

export const SITE_META = {
  en: {
    ...HOME_META.en,
    dock: DOCK_META.en,
    audit: AUDIT_META.en,
  },
  fr: {
    ...HOME_META.fr,
    dock: DOCK_META.fr,
    audit: AUDIT_META.fr,
  },
} as const

export { CASE_STUDIES, CLIENTS, getMosaicCells, getWritings }
