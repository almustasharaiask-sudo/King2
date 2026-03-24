import { Shield } from 'lucide-react';
import { AnalysisPage } from '../components/AnalysisPage';

export function Defense() {
  return (
    <AnalysisPage
      personalityType="defense"
      title="محامي دفاع"
      description="إعداد مذكرات الدفاع القوية واستراتيجيات الترافع الفعالة"
      icon={Shield}
      color="green"
    />
  );
}
