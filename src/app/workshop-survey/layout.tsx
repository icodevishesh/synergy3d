import { Metadata } from 'next';
import { getMetadataForPath } from '@/data/seoData';

export const metadata: Metadata = getMetadataForPath('/workshop-survey');

export default function WorkshopSurveyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
