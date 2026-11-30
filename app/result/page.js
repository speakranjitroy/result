import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ResultView from '@/components/ResultView';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ResultPage() {
  const settings = await db.getSettings();
  return (
    <main>
      <SiteHeader settings={settings} variant="result" />
      <ResultView />
      <SiteFooter settings={settings} />
    </main>
  );
}
