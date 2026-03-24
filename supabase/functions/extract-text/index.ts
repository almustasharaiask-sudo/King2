import { GoogleGenerativeAI } from 'npm:@google/generative-ai@0.2.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

async function extractTextFromImage(imageData: Uint8Array, mimeType: string): Promise<string> {
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(geminiApiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const base64Data = btoa(String.fromCharCode(...imageData));

  const result = await model.generateContent([
    'استخرج جميع النصوص الموجودة في هذه الصورة بدقة. إذا كانت الصورة تحتوي على مستند قانوني أو عقد، قم باستخراج كل النص بالتفصيل مع الحفاظ على التنسيق.',
    {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    },
  ]);

  return result.response.text();
}

async function extractTextFromPDF(pdfData: Uint8Array): Promise<string> {
  const textDecoder = new TextDecoder('utf-8');
  const pdfText = textDecoder.decode(pdfData);

  const textMatches = pdfText.match(/\(([^)]+)\)/g);
  if (textMatches) {
    return textMatches.map(match => match.slice(1, -1)).join(' ');
  }

  return 'لم يتم العثور على نص في ملف PDF. يرجى المحاولة مرة أخرى أو استخدام صورة من المستند.';
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return new Response(
        JSON.stringify({ error: 'No file provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const fileName = file.name.toLowerCase();
    let extractedText = '';

    if (fileName.endsWith('.txt')) {
      const textDecoder = new TextDecoder('utf-8');
      extractedText = textDecoder.decode(uint8Array);
    } else if (fileName.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
      extractedText = await extractTextFromImage(uint8Array, file.type);
    } else if (fileName.endsWith('.pdf')) {
      extractedText = await extractTextFromPDF(uint8Array);
    } else {
      return new Response(
        JSON.stringify({ error: 'Unsupported file type. Please upload TXT, PDF, or image files.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ text: extractedText }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Text extraction error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
