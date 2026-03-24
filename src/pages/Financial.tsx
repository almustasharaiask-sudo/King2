import { TrendingUp } from 'lucide-react';
import { AnalysisPage } from '../components/AnalysisPage';

export function Financial() {
  return (
    <AnalysisPage
      personalityType="financial"
      title="محلل مالي وائتماني"
      description="تحليل الجدارة الائتمانية وتقييم المخاطر المالية بدقة"
      icon={TrendingUp}
      color="red"
    />
  );
}
