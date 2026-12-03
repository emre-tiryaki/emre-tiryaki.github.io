import { useTranslation } from '../../hooks/translation';
import { WORK_WITH_ME_DATA } from '../../data/professional';

/** Current language plus its /work-with-me content (falls back to TR). */
export function useWorkWithMeData() {
  const { lang } = useTranslation();
  return { lang, data: WORK_WITH_ME_DATA[lang] || WORK_WITH_ME_DATA.tr };
}
