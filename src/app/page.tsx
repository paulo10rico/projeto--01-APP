"use client"

import { useState, useEffect } from "react"
import { Clock, Heart, MessageCircle, Shield, Sparkles, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

type Substance = "alcohol" | "cigarette" | "both"
type Message = { role: "user" | "assistant"; content: string }

const motivationalPhrases = [
  "Um dia de cada vez ✨",
  "Você já venceu hoje 💙",
  "Seu esforço está valendo a pena 🎯",
  "Cada momento conta",
  "Você é mais forte do que imagina",
  "O progresso é seu, ninguém tira isso de você"
]

const milestones = [
  { days: 1, message: "Primeiro dia! Você deu o passo mais importante 💙" },
  { days: 3, message: "3 dias! Seu corpo já está se recuperando ✨" },
  { days: 7, message: "Uma semana! Você está incrível 🎉" },
  { days: 15, message: "15 dias! Sua mente está mais clara 🧠" },
  { days: 30, message: "Um mês! Parabéns, seu corpo e mente agradecem 🎊" },
  { days: 60, message: "2 meses! Você provou que é capaz 💪" },
  { days: 90, message: "3 meses! Transformação real acontecendo 🌟" }
]

const breathingExercises = [
  {
    title: "Respiração 4-7-8",
    steps: [
      "Inspire pelo nariz contando até 4",
      "Segure a respiração contando até 7",
      "Expire pela boca contando até 8",
      "Repita mais 2 vezes"
    ]
  },
  {
    title: "Atenção Plena",
    steps: [
      "Feche os olhos suavemente",
      "Observe 5 coisas que você pode ouvir",
      "Sinta 4 coisas que você pode tocar",
      "Perceba 3 coisas que você pode ver",
      "Respire fundo e volte ao presente"
    ]
  },
  {
    title: "Ancoragem no Corpo",
    steps: [
      "Pressione seus pés no chão",
      "Sinta o peso do seu corpo na cadeira",
      "Aperte e relaxe suas mãos 3 vezes",
      "Respire profundamente",
      "Você está seguro aqui e agora"
    ]
  }
]

export default function RefocusApp() {
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [substance, setSubstance] = useState<Substance | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [showCrisisMode, setShowCrisisMode] = useState(false)
  const [exerciseStep, setExerciseStep] = useState(0)
  const [exerciseTimer, setExerciseTimer] = useState(60)
  const [currentExercise, setCurrentExercise] = useState(0)
  const [showChat, setShowChat] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [motivationalPhrase, setMotivationalPhrase] = useState(motivationalPhrases[0])
  const [showMilestone, setShowMilestone] = useState(false)
  const [milestoneMessage, setMilestoneMessage] = useState("")

  // Atualizar tempo a cada segundo
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Carregar dados salvos
  useEffect(() => {
    const saved = localStorage.getItem("refocus-data")
    if (saved) {
      const data = JSON.parse(saved)
      setStartDate(new Date(data.startDate))
      setSubstance(data.substance)
      setShowOnboarding(false)
    }
  }, [])

  // Rotacionar frases motivacionais
  useEffect(() => {
    const interval = setInterval(() => {
      setMotivationalPhrase(motivationalPhrases[Math.floor(Math.random() * motivationalPhrases.length)])
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  // Timer do exercício anti-recaída
  useEffect(() => {
    if (showCrisisMode && exerciseTimer > 0) {
      const timer = setTimeout(() => setExerciseTimer(exerciseTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
    if (exerciseTimer === 0) {
      setShowCrisisMode(false)
      setExerciseTimer(60)
      setExerciseStep(0)
      alert("Parabéns! Você resistiu ao impulso 💙")
    }
  }, [showCrisisMode, exerciseTimer])

  // Verificar marcos
  useEffect(() => {
    if (!startDate) return
    const days = Math.floor((currentTime.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    const milestone = milestones.find(m => m.days === days)
    if (milestone && !showMilestone) {
      setMilestoneMessage(milestone.message)
      setShowMilestone(true)
      setTimeout(() => setShowMilestone(false), 5000)
    }
  }, [currentTime, startDate])

  const handleStart = (selectedSubstance: Substance) => {
    const now = new Date()
    setStartDate(now)
    setSubstance(selectedSubstance)
    setShowOnboarding(false)
    localStorage.setItem("refocus-data", JSON.stringify({ startDate: now, substance: selectedSubstance }))
  }

  const calculateTime = () => {
    if (!startDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    const diff = currentTime.getTime() - startDate.getTime()
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000)
    }
  }

  const startCrisisMode = () => {
    setShowCrisisMode(true)
    setExerciseStep(0)
    setExerciseTimer(60)
    setCurrentExercise(Math.floor(Math.random() * breathingExercises.length))
  }

  const sendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage = inputMessage
    setInputMessage("")
    setMessages(prev => [...prev, { role: "user", content: userMessage }])
    setIsTyping(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, substance })
      })

      const data = await response.json()
      setMessages(prev => [...prev, { role: "assistant", content: data.message }])
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Estou aqui com você. Às vezes a conexão falha, mas você não está sozinho 💙" 
      }])
    } finally {
      setIsTyping(false)
    }
  }

  const time = calculateTime()

  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 shadow-xl">
          <div className="text-center space-y-2">
            <Heart className="w-16 h-16 mx-auto text-blue-500" />
            <h1 className="text-3xl font-bold text-gray-800">Refocus</h1>
            <p className="text-gray-600">Um dia de cada vez, com você</p>
          </div>

          <div className="space-y-3">
            <p className="text-center text-sm text-gray-600">O que você quer reduzir ou parar?</p>
            <Button 
              onClick={() => handleStart("alcohol")} 
              className="w-full h-14 text-lg bg-blue-500 hover:bg-blue-600"
            >
              🍺 Álcool
            </Button>
            <Button 
              onClick={() => handleStart("cigarette")} 
              className="w-full h-14 text-lg bg-green-500 hover:bg-green-600"
            >
              🚬 Cigarro
            </Button>
            <Button 
              onClick={() => handleStart("both")} 
              className="w-full h-14 text-lg bg-purple-500 hover:bg-purple-600"
            >
              💪 Ambos
            </Button>
          </div>

          <p className="text-xs text-center text-gray-500">
            Seu progresso é privado e salvo apenas no seu dispositivo
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-blue-500" />
            <h1 className="text-xl font-bold text-gray-800">Refocus</h1>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setShowChat(true)}
            className="gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Conversar
          </Button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6 pb-24">
        {/* Frase Motivacional */}
        <div className="text-center py-4 animate-in fade-in duration-500">
          <p className="text-lg text-gray-700 font-medium">{motivationalPhrase}</p>
        </div>

        {/* Contador Principal */}
        <Card className="p-8 text-center space-y-4 shadow-lg bg-gradient-to-br from-white to-blue-50">
          <Clock className="w-12 h-12 mx-auto text-blue-500" />
          <div>
            <p className="text-sm text-gray-600 mb-2">Você está há</p>
            <div className="flex justify-center gap-4 flex-wrap">
              <div>
                <p className="text-4xl font-bold text-gray-800">{time.days}</p>
                <p className="text-xs text-gray-500">dias</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-gray-800">{time.hours}</p>
                <p className="text-xs text-gray-500">horas</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-gray-800">{time.minutes}</p>
                <p className="text-xs text-gray-500">min</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-gray-800">{time.seconds}</p>
                <p className="text-xs text-gray-500">seg</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              {substance === "alcohol" && "sem álcool"}
              {substance === "cigarette" && "sem cigarro"}
              {substance === "both" && "sem álcool e cigarro"}
            </p>
          </div>
        </Card>

        {/* Marcos */}
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h3 className="font-semibold text-gray-800">Próximos Marcos</h3>
          </div>
          <div className="space-y-2">
            {milestones.filter(m => m.days > time.days).slice(0, 3).map((milestone, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{milestone.days} dias</span>
                <Progress 
                  value={(time.days / milestone.days) * 100} 
                  className="w-32 h-2"
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Benefícios */}
        <Card className="p-6 space-y-3 bg-gradient-to-br from-green-50 to-blue-50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-gray-800">Benefícios que você já está sentindo</h3>
          </div>
          <ul className="space-y-2 text-sm text-gray-700">
            {time.days >= 1 && <li>✓ Seu corpo começou a se recuperar</li>}
            {time.days >= 3 && <li>✓ Sua energia está aumentando</li>}
            {time.days >= 7 && <li>✓ Seu sono está melhorando</li>}
            {time.days >= 15 && <li>✓ Sua mente está mais clara</li>}
            {time.days >= 30 && <li>✓ Sua saúde melhorou significativamente</li>}
          </ul>
        </Card>
      </div>

      {/* Botão Anti-Recaída Fixo */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-sm border-t border-gray-200">
        <div className="max-w-2xl mx-auto">
          <Button 
            onClick={startCrisisMode}
            className="w-full h-14 text-lg bg-red-500 hover:bg-red-600 gap-2 shadow-lg"
          >
            <Shield className="w-6 h-6" />
            Estou com vontade - Me ajude agora
          </Button>
        </div>
      </div>

      {/* Modal Modo Anti-Recaída */}
      <Dialog open={showCrisisMode} onOpenChange={setShowCrisisMode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">Você consegue 💙</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="text-center">
              <div className="text-6xl font-bold text-blue-500 mb-2">{exerciseTimer}s</div>
              <p className="text-sm text-gray-600">Respire comigo por 60 segundos</p>
            </div>

            <Card className="p-6 bg-blue-50 space-y-3">
              <h4 className="font-semibold text-gray-800">{breathingExercises[currentExercise].title}</h4>
              <ol className="space-y-2 text-sm text-gray-700">
                {breathingExercises[currentExercise].steps.map((step, i) => (
                  <li key={i} className={exerciseStep === i ? "font-bold text-blue-600" : ""}>
                    {i + 1}. {step}
                  </li>
                ))}
              </ol>
            </Card>

            <Button 
              onClick={() => setExerciseStep(Math.min(exerciseStep + 1, breathingExercises[currentExercise].steps.length - 1))}
              className="w-full"
              variant="outline"
            >
              Próximo passo
            </Button>

            <p className="text-xs text-center text-gray-500">
              O impulso passa. Você é mais forte do que ele.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Chat com Psicóloga IA */}
      <Dialog open={showChat} onOpenChange={setShowChat}>
        <DialogContent className="max-w-2xl h-[600px] flex flex-col p-0">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-blue-500" />
              Conversar com a Psicóloga
            </DialogTitle>
            <p className="text-xs text-gray-500">Estou aqui para te ouvir, sem julgamentos</p>
          </DialogHeader>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-8 space-y-2">
                  <Heart className="w-12 h-12 mx-auto text-blue-400" />
                  <p className="text-gray-600">Olá! Como você está se sentindo hoje?</p>
                  <p className="text-sm text-gray-500">Pode me contar o que quiser, estou aqui para te apoiar</p>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.role === "user" 
                      ? "bg-blue-500 text-white" 
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-3 rounded-2xl">
                    <p className="text-sm text-gray-500">Digitando...</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Digite sua mensagem..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button onClick={sendMessage} className="rounded-full px-6">
                Enviar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Toast de Marco */}
      {showMilestone && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-white shadow-2xl rounded-2xl p-6 max-w-sm animate-in slide-in-from-top duration-500 border-2 border-yellow-400">
          <div className="text-center space-y-2">
            <Trophy className="w-12 h-12 mx-auto text-yellow-500" />
            <p className="font-semibold text-gray-800">{milestoneMessage}</p>
          </div>
        </div>
      )}
    </div>
  )
}
