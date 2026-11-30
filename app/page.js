import SiteHeader from '@/components/SiteHeader';
import CheckForm from '@/components/CheckForm';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const settings = await db.getSettings();
  return (
    <main>
      <SiteHeader settings={settings} variant="check" />
      <CheckForm cardHeading={settings.cardHeading} buttonText={settings.buttonText} />
    </main>
  );
}
