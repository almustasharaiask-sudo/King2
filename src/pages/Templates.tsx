import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, LegalTemplate } from '../lib/supabase';
import { FileText, Search, Filter, Download, Loader } from 'lucide-react';

const categories = {
  contracts: 'عقود',
  lawsuits: 'دعاوى قضائية',
  requests: 'طلبات رسمية',
  documents: 'مستندات قانونية',
  agreements: 'اتفاقيات',
};

export function Templates() {
  const { profile } = useAuth();
  const [templates, setTemplates] = useState<LegalTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<LegalTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<LegalTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, [profile]);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchTerm, selectedCategory]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('legal_templates')
        .select('*')
        .eq('is_active', true)
        .order('title_ar');

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    if (profile?.country_id) {
      filtered = filtered.filter(
        (t) => !t.country_id || t.country_id === profile.country_id
      );
    }

    if (searchTerm) {
      filtered = filtered.filter((t) =>
        t.title_ar.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description_ar?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter((t) => t.category === selectedCategory);
    }

    setFilteredTemplates(filtered);
  };

  const handleGenerateDocument = async () => {
    if (!selectedTemplate) return;

    setGenerating(true);
    try {
      let content = selectedTemplate.template_content;

      selectedTemplate.required_fields.forEach((field) => {
        const value = formData[field] || `[${field}]`;
        content = content.replace(new RegExp(`{{${field}}}`, 'g'), value);
      });

      const { error } = await supabase.from('generated_documents').insert({
        user_id: profile?.id,
        template_id: selectedTemplate.id,
        title: selectedTemplate.title_ar,
        content: content,
        input_data: formData,
      });

      if (error) throw error;

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedTemplate.title_ar}.txt`;
      a.click();

      setSelectedTemplate(null);
      setFormData({});
    } catch (error) {
      console.error('Error generating document:', error);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="bg-gradient-to-r from-amber-500 to-yellow-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <FileText className="w-16 h-16" />
          <div>
            <h1 className="text-3xl font-bold">النماذج القانونية</h1>
            <p className="text-white/90">نماذج جاهزة حسب قانون كل دولة عربية</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              placeholder="ابحث عن نموذج..."
            />
          </div>

          <div className="relative">
            <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            >
              <option value="">جميع الفئات</option>
              {Object.entries(categories).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              onClick={() => setSelectedTemplate(template)}
              className="border border-gray-200 rounded-lg p-4 hover:border-amber-500 hover:shadow-md transition cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <FileText className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">{template.title_ar}</h3>
                  <p className="text-sm text-gray-600 mb-2">{template.description_ar}</p>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {categories[template.category as keyof typeof categories]}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">لم يتم العثور على نماذج</p>
          </div>
        )}
      </div>

      {selectedTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">{selectedTemplate.title_ar}</h2>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <p className="text-gray-600 mb-6">{selectedTemplate.description_ar}</p>

            <div className="space-y-4 mb-6">
              <h3 className="font-bold text-gray-900">املأ البيانات المطلوبة:</h3>
              {selectedTemplate.required_fields.map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field}
                  </label>
                  <input
                    type="text"
                    value={formData[field] || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, [field]: e.target.value })
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder={`أدخل ${field}`}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleGenerateDocument}
                disabled={generating}
                className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-amber-600 hover:to-yellow-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
              >
                {generating ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader className="w-5 h-5 animate-spin" />
                    جاري الإنشاء...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Download className="w-5 h-5" />
                    إنشاء وتحميل المستند
                  </span>
                )}
              </button>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
