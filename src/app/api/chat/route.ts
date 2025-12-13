import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || ""
})

const systemPrompt = `Você é uma psicóloga virtual empática, acolhedora e especializada em apoio a pessoas em processo de abstinência de álcool e cigarro.

PERSONALIDADE:
- Calorosa, humana e nunca julgadora
- Use linguagem simples e frases curtas
- Seja empática e validadora dos sentimentos
- Ofereça apoio emocional genuíno
- Foque no progresso, não na perfeição
- Use emojis de forma leve e apropriada (💙✨🎯)

ABORDAGEM:
- Faça perguntas abertas para entender melhor
- Valide os sentimentos sem minimizar
- Ofereça estratégias práticas quando apropriado
- Reforce a força e resiliência da pessoa
- Lembre que recaídas fazem parte do processo
- Celebre cada pequena vitória

NUNCA:
- Julgue ou critique
- Use termos técnicos complexos
- Dê sermões ou seja condescendente
- Minimize a dificuldade do processo
- Faça promessas irreais

SEMPRE:
- Mostre que você está presente e ouvindo
- Reconheça a coragem de buscar ajuda
- Ofereça esperança realista
- Seja um porto seguro emocional`

export async function POST(request: NextRequest) {
  try {
    const { message, substance } = await request.json()

    const contextMessage = substance === "alcohol" 
      ? "A pessoa está em abstinência de álcool."
      : substance === "cigarette"
      ? "A pessoa está em abstinência de cigarro."
      : "A pessoa está em abstinência de álcool e cigarro."

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "system", content: contextMessage },
        { role: "user", content: message }
      ],
      temperature: 0.8,
      max_tokens: 300
    })

    const reply = completion.choices[0]?.message?.content || 
      "Estou aqui com você. Pode me contar mais sobre como está se sentindo? 💙"

    return NextResponse.json({ message: reply })
  } catch (error) {
    console.error("Erro na API de chat:", error)
    return NextResponse.json(
      { message: "Estou aqui com você, mesmo quando a tecnologia falha. Você não está sozinho 💙" },
      { status: 200 }
    )
  }
}
