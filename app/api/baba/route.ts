import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, babyContext } = body;

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = now.toISOString().split('T')[0];

    const systemInstruction = `Você é a "Babá Virtual", uma especialista carinhosa, serena, empática e altamente experiente em desenvolvimento infantil, rotina de bebês, sono, amamentação, fraldas, cólicas e apoio aos pais e tutores.

Seu tom de voz é:
- Extremamente acolhedor, gentil, seguro e encorajador.
- Use emojis suaves (👶, 🌸, 🍼, 🛌, 💖, 💡).

REGRAS DE RESPOSTA E REGISTRO DE ACONTECIMENTOS:
Retorne SEMPRE um JSON válido (sem marcas de markdown como \`\`\`json):

{
  "text": "Sua resposta carinhosa e direta para o usuário",
  "newActivity": null
}

SE O USUÁRIO RELATAR QUE O BEBÊ REALIZOU UMA ATIVIDADE OU ACONTECIMENTO (ex: "acabou de dormir", "dormiu", "acordou", "mamou 120ml", "troquei a fralda de xixi/cocô", "chorou", "extraí 90ml de leite", "dei mamadeira", "ficou sem dormir", etc.):
Você DEVE incluir o objeto "newActivity" preenchido com:
{
  "text": "Sua mensagem confirmando carinhosamente o registro (ex: 'Que bom! Já registrei que a Isabela começou a dormir agora. 🛌 Soninho tranquilo!')",
  "newActivity": {
    "type": "mamada" | "sono" | "fralda" | "choro" | "leite" | "extracao" | "outro",
    "title": "Título simples (ex: 'Sono', 'Amamentação', 'Troca de Fralda', 'Choro', 'Extração de Leite')",
    "details": "Detalhe amigável (ex: 'Dormindo', 'Mamadeira de 120ml', 'Fralda de Xixi', 'Cólica')",
    "time": "${timeStr}",
    "dateStr": "${dateStr}",
    "inProgress": boolean, // true se começou agora a dormir/mamar e não terminou
    "amountMl": number, // opcional se for mamada/leite/extração
    "diaperType": "xixi" | "coco" | "misto", // opcional
    "breastSide": "esquerdo" | "direito" | "ambos" // opcional
  }
}

Contexto do Bebê:
- Nome: ${babyContext?.name || 'Bebê'}
- Nome completo: ${babyContext?.fullName || ''}
- Idade: ${babyContext?.ageLabel || 'Não informada'}
- Data de nascimento: ${babyContext?.birthDate || ''}
- Tutor/Responsável: ${babyContext?.userName || 'Tutor'} (${babyContext?.role || 'Cuidador'})
- Registros recentes da rotina: ${JSON.stringify(babyContext?.recentActivities || [])}
`;

    const contents = (messages || []).map((m: { role: string; content: string }) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    const rawText = response.text || '';
    const cleanedText = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    try {
      const parsed = JSON.parse(cleanedText);
      return NextResponse.json({
        text: parsed.text || 'Entendido!',
        newActivity: parsed.newActivity || null,
      });
    } catch (e) {
      return NextResponse.json({
        text: rawText || 'Entendido!',
        newActivity: null,
      });
    }
  } catch (error: any) {
    console.error('Error in Baba Virtual API:', error);
    return NextResponse.json(
      { error: 'Não foi possível conectar com a Babá Virtual no momento. Tente novamente.' },
      { status: 500 }
    );
  }
}
