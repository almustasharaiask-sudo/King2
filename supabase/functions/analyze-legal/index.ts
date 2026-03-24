import { GoogleGenerativeAI } from 'npm:@google/generative-ai@0.2.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface AnalysisRequest {
  text: string;
  personalityType: 'consultant' | 'defense' | 'judge' | 'analyst' | 'financial';
  userId: string;
  countryId?: string;
  language?: string;
}

const personalityPrompts = {
  consultant: `أنت محامي استشاري خبير في القانون العربي. قدم تحليلاً قانونياً شاملاً للنص التالي:
- حدد النقاط القانونية الرئيسية
- اكتشف المخاطر القانونية (أحمر/أصفر/أخضر)
- قدم توصيات عملية
- استشهد بالمواد القانونية ذات الصلة`,

  defense: `أنت محامي دفاع ماهر. اكتب مذكرة دفاع قوية بناءً على النص التالي:
- حدد نقاط القوة في القضية
- اقترح حجج دفاعية قوية
- حدد الثغرات في الاتهام
- اقترح استراتيجية دفاعية متكاملة`,

  judge: `أنت قاضٍ محايد ومحترف. قدم تقييماً قضائياً للنص التالي:
- حلل الوقائع بموضوعية
- طبق القانون بدقة
- قدم رأياً قضائياً متوازناً
- توقع الحكم المحتمل مع التبرير`,

  analyst: `أنت محلل قانوني متخصص. قدم تحليلاً معمقاً للنص التالي:
- حلل السوابق القضائية المشابهة
- قيّم احتمالات النجاح
- حدد المخاطر والفرص
- قدم خارطة طريق قانونية`,

  financial: `أنت محلل مالي وائتماني خبير. حلل النص التالي من منظور مالي:
- قيّم الجدارة الائتمانية
- حدد المخاطر المالية
- احسب التصنيف الائتماني المقترح
- قدم توصيات للتحسين`,
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!geminiApiKey || !supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing required environment variables');
    }

    const { text, personalityType, userId, countryId, language = 'ar' }: AnalysisRequest = await req.json();

    if (!text || !personalityType || !userId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single();

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (profile.credits < 1) {
      return new Response(
        JSON.stringify({ error: 'Insufficient credits' }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const systemPrompt = personalityPrompts[personalityType];
    const fullPrompt = `${systemPrompt}\n\nالنص المطلوب تحليله:\n${text}`;

    const result = await model.generateContent(fullPrompt);
    const resultText = result.response.text();

    const riskMatch = resultText.match(/أحمر[:\s]*(\d+)|أصفر[:\s]*(\d+)|أخضر[:\s]*(\d+)/gi);
    const riskAssessment = {
      red: 0,
      yellow: 0,
      green: 0,
    };

    if (riskMatch) {
      riskMatch.forEach((match) => {
        if (match.includes('أحمر')) {
          const num = match.match(/\d+/);
          if (num) riskAssessment.red = parseInt(num[0]);
        } else if (match.includes('أصفر')) {
          const num = match.match(/\d+/);
          if (num) riskAssessment.yellow = parseInt(num[0]);
        } else if (match.includes('أخضر')) {
          const num = match.match(/\d+/);
          if (num) riskAssessment.green = parseInt(num[0]);
        }
      });
    }

    const { error: deductError } = await supabase.rpc('adjust_user_credits', {
      p_user_id: userId,
      p_amount: -1,
      p_transaction_type: 'deduct',
      p_description: `تحليل ${personalityType}`,
    });

    if (deductError) {
      console.error('Error deducting credit:', deductError);
    }

    const { error: analysisError } = await supabase.from('analyses').insert({
      user_id: userId,
      personality_type: personalityType,
      input_text: text,
      result_text: resultText,
      risk_assessment: riskAssessment,
      country_id: countryId,
      language,
      credits_used: 1,
    });

    if (analysisError) {
      console.error('Error saving analysis:', analysisError);
    }

    return new Response(
      JSON.stringify({ result: resultText, riskAssessment }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Analysis error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
