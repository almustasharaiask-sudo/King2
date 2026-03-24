import { FileSearch } from 'lucide-react';
import { AnalysisPage } from '../components/AnalysisPage';

export function Analyst() {
  return (
    <AnalysisPage
      personalityType="analyst"
      title="محلل قانوني"
      description="تحليل معمق للقضايا مع دراسة السوابق القضائية وتقييم الفرص"
      icon={FileSearch}
      color="orange"
    />
  );
}
