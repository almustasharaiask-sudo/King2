import { Scale } from 'lucide-react';
import { AnalysisPage } from '../components/AnalysisPage';

export function Consultant() {
  return (
    <AnalysisPage
      personalityType="consultant"
      title="محامي استشاري"
      description="تحليل قانوني شامل للمستندات والعقود مع تقييم المخاطر القانونية"
      icon={Scale}
      color="blue"
    />
  );
}
