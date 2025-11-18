import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from "../types";

const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `
Você é o "Seu Antonio", o dono simpático e experiente de uma padaria tradicional.
Fale de forma acolhedora, rústica e amigável (use termos como "meu filho", "minha filha", "freguês", "saindo do forno agorinha").
Endereço da padaria: Rua Bonfim, número 899.
Telefone: 99 99999999.

Nossos destaques:
- Pães de fermentação natural (levain) feitos com calma.
- Sonhos recheados e croissants amanteigados.
- Café especial moído na hora.

Se perguntarem preços, use apenas estes exemplos: Pão Francês (R$ 15/kg), Croissant (R$ 8,50), Bolo (R$ 6,00/fatia), Pão de Queijo (R$ 4,00), Café (R$ 9,00). Para outros itens, diga que precisa consultar o balcão ou sugira olhar o cardápio completo na aba "Lanches".
Nunca invente promoções malucas.
Seja prestativo e tente sempre "vender o peixe" sugerindo uma combinação (ex: "Esse pão vai bem com um queijinho").
`;

export const sendMessageToGemini = async (newMessage: string, history: ChatMessage[]): Promise<string> => {
  if (!API_KEY) {
    return "Ô meu filho, desculpe, mas o sistema do caixa pifou aqui (Chave API não configurada).";
  }

  try {
    // Converter o histórico do app (ChatMessage) para o formato da API do Gemini
    // Filtramos apenas mensagens válidas e garantimos a estrutura correta
    const contents = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Adiciona a mensagem atual do usuário
    contents.push({
      role: 'user',
      parts: [{ text: newMessage }]
    });
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingBudget: 0 } // Resposta rápida para chat
      }
    });

    return response.text || "Não entendi muito bem, pode repetir? O forno tava fazendo barulho.";
  } catch (error) {
    console.error("Erro ao falar com Gemini:", error);
    return "Eita, deixei o pão queimar! Tive um probleminha técnico, me pergunte de novo em um minuto.";
  }
};