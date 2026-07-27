import { GoogleGenAI, Type } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json();

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return NextResponse.json(
        { error: 'Transcrição vazia ou inválida.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Chave de API Gemini não configurada.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `Você é um assistente especializado em rotina de bebês. Analise o seguinte registro falado por um pai ou mãe:
"${transcript}"

Identifique a intenção principal e extraia os dados estruturados em português.
Exemplos de intenção:
- "Bento mamou por 15 minutos" -> type: "mamada", title: "Amamentação", details: "Peito - 15 minutos", durationMinutes: 15
- "Bento dormiu agora" -> type: "sono", title: "Dormiu", details: "Início do sono agora"
- "Troquei fralda com xixi e cocô às 08:30" -> type: "fralda", title: "Troca de Fralda", details: "Fralda Suja (Xixi e Cocô)", diaperType: "misto", timestamp: "08:30"
- "Guardei 120ml de leite na geladeira" -> type: "leite", title: "Leite Armazenado", details: "120ml na geladeira", amountMl: 120, milkLocation: "geladeira"
- "Bento chorou por colica por 10min" -> type: "choro", title: "Choro", details: "Cólica por 10min", durationMinutes: 10

Categorias válidas para "type": "mamada", "sono", "fralda", "choro", "leite", "outro".
Se a transcrição for em português ou outro idioma, retorne em português.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, description: 'Tipo da atividade (mamada, sono, fralda, choro, leite, outro)' },
            title: { type: Type.STRING, description: 'Título formatado para exibição no app' },
            details: { type: Type.STRING, description: 'Descrição textual dos detalhes' },
            durationMinutes: { type: Type.NUMBER, description: 'Duração em minutos se mencionado, senão null' },
            amountMl: { type: Type.NUMBER, description: 'Quantidade em ml se for leite/mamadeira, senão null' },
            diaperType: { type: Type.STRING, description: 'xixi, coco, misto ou null' },
            breastSide: { type: Type.STRING, description: 'esquerdo, direito, ambos ou null' },
            milkLocation: { type: Type.STRING, description: 'geladeira, congelador ou null' },
            timestamp: { type: Type.STRING, description: 'Horário formatado no formato HH:MM se mencionado, senão null' },
            summary: { type: Type.STRING, description: 'Frase amigável de confirmação do registro (ex: "Registrado 15 min de mamada!")' },
          },
          required: ['type', 'title', 'details', 'summary'],
        },
      },
    });

    const parsedText = response.text || '{}';
    const parsedData = JSON.parse(parsedText);

    return NextResponse.json({
      success: true,
      data: parsedData,
    });
  } catch (error: any) {
    console.error('Erro na rota Gemini parse-voice:', error);
    return NextResponse.json(
      { error: error.message || 'Falha ao analisar voz com Gemini.' },
      { status: 500 }
    );
  }
}
