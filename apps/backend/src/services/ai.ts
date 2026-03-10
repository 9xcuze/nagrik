import Groq from 'groq-sdk';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─── 1. IMAGE ANALYSIS via Moondream ────────────────────────────────────────
export const analyzeImage = async (imagePath: string): Promise<string> => {
  try {
    console.log('🔍 Analyzing image with Moondream...');
    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');

    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'moondream',
        prompt: 'Describe this civic infrastructure issue in detail. What is the problem? How severe is it?',
        images: [base64Image],
        stream: false,
      }),
    });

    const data = await response.json() as any;
    console.log('✅ Image analysis done:', data.response?.substring(0, 100));
    return data.response || 'Could not analyze image';
  } catch (error) {
    console.error('Image analysis error:', error);
    return 'Image analysis unavailable';
  }
};

// ─── 2. AUDIO TRANSCRIPTION via Whisper ─────────────────────────────────────
export const transcribeAudio = async (audioPath: string): Promise<string> => {
  try {
    console.log('🎤 Transcribing audio with Whisper...');
    await execAsync(
      `whisper "${audioPath}" --model small --output_format txt --output_dir /tmp/whisper-output --language Hindi`,
      { timeout: 120000 }
    );

    const baseName = path.basename(audioPath, path.extname(audioPath));
    const outputFile = `/tmp/whisper-output/${baseName}.txt`;

    if (fs.existsSync(outputFile)) {
      const transcript = fs.readFileSync(outputFile, 'utf-8').trim();
      console.log('✅ Transcription done:', transcript.substring(0, 100));
      return transcript;
    }

    return 'Could not transcribe audio';
  } catch (error) {
    console.error('Transcription error:', error);
    return 'Audio transcription unavailable';
  }
};

// ─── 3. KEYWORD-BASED DEPARTMENT MAPPING (fallback) ─────────────────────────
export const mapToDepartment = (text: string): { department: string; issueType: string } => {
  const t = text.toLowerCase();

  if (t.match(/water|pipe|sewage|drain|flood|overflow|leakage|sewer|nala/)) {
    return { department: 'Delhi Jal Board (DJB)', issueType: 'Water & Sewage' };
  }
  if (t.match(/garbage|waste|trash|dustbin|litter|dump|rubbish|plastic|debris|filth|dirty/)) {
    return { department: 'Municipal Corporation of Delhi (MCD)', issueType: 'Sanitation & Waste' };
  }
  if (t.match(/light|electricity|electric|wire|power|streetlight|lamp|transformer/)) {
    return { department: 'BSES / TPDDL', issueType: 'Electricity & Lighting' };
  }
  if (t.match(/pothole|road|street|footpath|divider|pavement|crack|bump|asphalt/)) {
    return { department: 'Public Works Department (PWD)', issueType: 'Road & Infrastructure' };
  }
  if (t.match(/tree|park|garden|green|plant|branch|grass/)) {
    return { department: 'Delhi Development Authority (DDA)', issueType: 'Parks & Greenery' };
  }
  if (t.match(/traffic|signal|sign|zebra|speed breaker/)) {
    return { department: 'Delhi Traffic Police', issueType: 'Traffic & Signals' };
  }

  return { department: 'Municipal Corporation of Delhi (MCD)', issueType: 'General Civic Issue' };
};

// ─── 4. FORMAL COMPLAINT + AI DEPARTMENT via Groq ───────────────────────────
export const generateFormalComplaint = async ({
  imageAnalysis,
  audioTranscript,
  userDescription,
  address,
  department,
  issueType,
}: {
  imageAnalysis: string;
  audioTranscript: string;
  userDescription: string;
  address: string;
  department: string;
  issueType: string;
}): Promise<{ title: string; formalComplaint: string; department: string; issueType: string }> => {
  try {
    console.log('📝 Generating formal complaint with Groq...');

    const prompt = `You are a civic complaint writer for Delhi, India.

Location: ${address}
Image Analysis: ${imageAnalysis}
Citizen Voice/Description: ${audioTranscript || userDescription || 'No description provided'}

Determine the correct Delhi department:
- "Public Works Department (PWD)" → road, pothole, footpath, divider
- "Delhi Jal Board (DJB)" → water, sewage, drainage, flooding
- "Municipal Corporation of Delhi (MCD)" → garbage, waste, sanitation, illegal construction
- "BSES / TPDDL" → electricity, streetlight, power
- "Delhi Development Authority (DDA)" → parks, trees, green areas
- "Delhi Traffic Police" → traffic signals, signs

Respond ONLY with this valid JSON object and nothing else:
{"title":"5-8 word issue title","department":"exact department name from list above","issueType":"2-4 word category","formalComplaint":"3-4 paragraph formal complaint letter"}`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1000,
    });

    const content = completion.choices[0]?.message?.content || '';
    console.log('✅ Formal complaint generated');

    // Extract JSON using regex
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');

    // Replace all control characters inside JSON string values
    const sanitized = jsonMatch[0]
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t');

    const parsed = JSON.parse(sanitized);

    return {
      title: parsed.title || issueType,
      formalComplaint: parsed.formalComplaint || content,
      department: parsed.department || department,
      issueType: parsed.issueType || issueType,
    };
  } catch (error) {
    console.error('Complaint generation error:', error);
    return {
      title: issueType,
      formalComplaint: `A civic issue of type "${issueType}" has been reported at ${address}. Immediate attention from ${department} is requested.`,
      department,
      issueType,
    };
  }
};

// ─── 5. FULL PIPELINE ────────────────────────────────────────────────────────
export const processComplaint = async ({
  imagePath,
  audioPaths,
  userDescription,
  address,
}: {
  imagePath?: string;
  audioPaths?: string[];
  userDescription?: string;
  address: string;
}): Promise<{
  title: string;
  formalComplaint: string;
  department: string;
  issueType: string;
  imageAnalysis: string;
  audioTranscript: string;
}> => {
  console.log('🚀 Starting AI pipeline...');

  const [imageAnalysis, ...transcripts] = await Promise.all([
    imagePath ? analyzeImage(imagePath) : Promise.resolve('No image provided'),
    ...(audioPaths || []).map(p => transcribeAudio(p)),
  ]);

  const audioTranscript = transcripts.filter(Boolean).join(' ');

  const combinedText = `${imageAnalysis} ${audioTranscript} ${userDescription || ''}`;
  const { department, issueType } = mapToDepartment(combinedText);

  const { title, formalComplaint, department: aiDepartment, issueType: aiIssueType } = await generateFormalComplaint({
    imageAnalysis,
    audioTranscript,
    userDescription: userDescription || '',
    address,
    department,
    issueType,
  });

  console.log('✅ AI pipeline complete!');
  return {
    title,
    formalComplaint,
    department: aiDepartment || department,
    issueType: aiIssueType || issueType,
    imageAnalysis,
    audioTranscript,
  };
};