import { Gavel } from 'lucide-react';
import { AnalysisPage } from '../components/AnalysisPage';

export function Judge() {
  return (
    <AnalysisPage
      personalityType="judge"
      title="قاضي افتراضي"
      description="تقييم محايد للقضايا وتوقع الأحكام المحتملة بناءً على القانون"
      icon={Gavel}
      color="purple"
    />
  );
}
