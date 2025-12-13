"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Heart, MessageCircle, Calendar, TrendingUp, Sparkles, Clock } from "lucide-react"

type CheckInData = {
  date: string
  alcohol: boolean
  tobacco: boolean
  feeling?: string
}

type Message = {
  role: "user" | "assistant"
  content: string
}

export default function Home() {
  const [daysClean, setDaysClean] = useState({ alcohol: 0, tobacco: 0 })
  const [todayChecked, setTodayChecked] = useState(false)
  const [feeling, setFeeling] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Olá! Estou aqui para apoiar você nessa jornada. Como você está se sentindo hoje?"
    }
  ])
  const [userInput, setUserInput] = useState("")
  const [showExercise, setShowExercise] = useState(false)
  const [exerciseStep, setExerciseStep] = useState(0)
  const [breathCount, setBreathCount] = useState(0)

  // Carregar dados do localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("abstinenceData")
    if (savedData) {
      const data = JSON.parse(savedData)
      setDaysClean(data.daysClean || { alcohol: 0, tobacco: 0 })
      
      // Verificar se já fez check-in hoje
      const today = new Date().toDateString()
      const lastCheckIn = data.lastCheckIn
      if (lastCheckIn === today) {
        setTodayChecked(true)
      }
    }

    const savedMessages = localStorage.getItem("chatMessages")
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages))
    }
  }, [])

  // Salvar dados
  const saveData = (data: any) => {
    localStorage.setItem("abstinenceData", JSON.stringify(data))
  }

  // Check-in diário
  const handleCheckIn = (substance: "alcohol" | "tobacco", consumed: boolean) => {
    const today = new Date().toDateString()
    
    const newDaysClean = { ...daysClean }
    if (consumed) {
      newDaysClean[substance] = 0
      // Mensagem de apoio em caso de recaída
      const supportMessage: Message = {
        role: "assistant",
        content: "Recaídas fazem parte do processo. O importante é que você voltou. Vamos continuar juntos, um dia de cada vez. 💙"
      }
      setMessages(prev => [...prev, supportMessage])
      localStorage.setItem("chatMessages", JSON.stringify([...messages, supportMessage]))
    } else {
      newDaysClean[substance] = daysClean[substance] + 1
    }

    setDaysClean(newDaysClean)
    setTodayChecked(true)
    
    saveData({
      daysClean: newDaysClean,
      lastCheckIn: today,
      history: [] // Pode expandir para histórico completo
    })
  }

  // Chat com IA
  const sendMessage = async () => {
    if (!userInput.trim()) return

    const newUserMessage: Message = { role: "user", content: userInput }
    const updatedMessages = [...messages, newUserMessage]
    setMessages(updatedMessages)
    setUserInput("")

    // Simular resposta empática da IA
    setTimeout(() => {
      const responses = [
        "Entendo como você se sente. Cada dia é uma vitória, e você está fazendo um trabalho incrível.",
        "Você não está sozinho nessa jornada. Estou aqui para apoiar você sempre que precisar.",
        "É normal ter momentos difíceis. O importante é que você está aqui, tentando. Isso já é muito corajoso.",
        "Lembre-se: progresso, não perfeição. Cada pequeno passo conta.",
        "Você é mais forte do que imagina. Vamos passar por isso juntos, um dia de cada vez.",
        "Que bom que você compartilhou isso comigo. Como posso ajudar você agora?"
      ]
      
      const aiResponse: Message = {
        role: "assistant",
        content: responses[Math.floor(Math.random() * responses.length)]
      }
      
      const finalMessages = [...updatedMessages, aiResponse]
      setMessages(finalMessages)
      localStorage.setItem("chatMessages", JSON.stringify(finalMessages))
    }, 1000)
  }

  // Exercício de 60 segundos
  const startExercise = () => {
    setShowExercise(true)
    setExerciseStep(0)
    setBreathCount(0)
  }

  const exerciseSteps = [
    "Feche os olhos e respire fundo...",
    "Inspire pelo nariz contando até 4...",
    "Segure a respiração por 4 segundos...",
    "Expire pela boca contando até 6...",
    "Você está indo muito bem. Continue...",
    "Sinta seu corpo relaxando...",
    "A vontade vai passar. Você é forte.",
    "Mais uma respiração profunda...",
    "Você conseguiu! A vontade já está menor."
  ]

  useEffect(() => {
    if (showExercise && exerciseStep < exerciseSteps.length) {
      const timer = setTimeout(() => {
        setExerciseStep(prev => prev + 1)
        if (exerciseStep % 3 === 0) {
          setBreathCount(prev => prev + 1)
        }
      }, 6000)
      return () => clearTimeout(timer)
    } else if (exerciseStep >= exerciseSteps.length) {
      setTimeout(() => setShowExercise(false), 2000)
    }
  }, [showExercise, exerciseStep])

  // Mensagem motivacional do dia
  const dailyMotivation = [
    "Hoje pode ser difícil, mas você não está sozinho. Vamos passar por isso juntos.",
    "Cada dia limpo é uma vitória. Celebre seu progresso!",
    "Você é mais forte do que qualquer vontade momentânea.",
    "Um dia de cada vez. Você está fazendo um trabalho incrível.",
    "Lembre-se do porquê você começou. Você merece essa mudança.",
    "Pequenos passos levam a grandes conquistas. Continue!",
    "Você já provou que é capaz. Hoje não será diferente."
  ]

  const todayMotivation = dailyMotivation[new Date().getDay()]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 pt-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-gray-100">
            Sua Jornada
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
            {todayMotivation}
          </p>
        </div>

        {/* Exercício de 60 segundos - Modal */}
        {showExercise && (
          <Card className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 p-8 bg-gradient-to-br from-blue-100 to-green-100 dark:from-blue-900 dark:to-green-900 border-2 border-blue-300 dark:border-blue-700 shadow-2xl">
            <div className="text-center space-y-6">
              <Clock className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 animate-pulse" />
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                Respire Comigo
              </h3>
              <p className="text-lg text-gray-700 dark:text-gray-200">
                {exerciseSteps[exerciseStep] || "Você conseguiu!"}
              </p>
              <div className="space-y-2">
                <Progress value={(exerciseStep / exerciseSteps.length) * 100} className="h-2" />
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Respirações: {breathCount}/3
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Contadores principais */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 border-blue-200 dark:border-blue-800">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Álcool</h3>
                <Heart className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-center">
                <p className="text-5xl font-bold text-blue-600 dark:text-blue-400">{daysClean.alcohol}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {daysClean.alcohol === 1 ? "dia limpo" : "dias limpos"}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 border-green-200 dark:border-green-800">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Cigarro</h3>
                <Sparkles className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-center">
                <p className="text-5xl font-bold text-green-600 dark:text-green-400">{daysClean.tobacco}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {daysClean.tobacco === 1 ? "dia limpo" : "dias limpos"}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Botão de emergência */}
        <Card className="p-4 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900 dark:to-red-900 border-2 border-orange-300 dark:border-orange-700">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <p className="font-semibold text-gray-800 dark:text-gray-100">Sentindo vontade de recair?</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">Faça um exercício rápido de 60 segundos</p>
            </div>
            <Button 
              onClick={startExercise}
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white w-full sm:w-auto"
            >
              <Clock className="w-5 h-5 mr-2" />
              Começar Agora
            </Button>
          </div>
        </Card>

        {/* Tabs principais */}
        <Tabs defaultValue="checkin" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 dark:bg-gray-800/80">
            <TabsTrigger value="checkin" className="data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900">
              <Calendar className="w-4 h-4 mr-2" />
              Check-in
            </TabsTrigger>
            <TabsTrigger value="chat" className="data-[state=active]:bg-green-100 dark:data-[state=active]:bg-green-900">
              <MessageCircle className="w-4 h-4 mr-2" />
              Conversar
            </TabsTrigger>
            <TabsTrigger value="progress" className="data-[state=active]:bg-purple-100 dark:data-[state=active]:bg-purple-900">
              <TrendingUp className="w-4 h-4 mr-2" />
              Progresso
            </TabsTrigger>
          </TabsList>

          {/* Check-in diário */}
          <TabsContent value="checkin" className="space-y-4">
            <Card className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
                Como foi seu dia hoje?
              </h3>
              
              {!todayChecked ? (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <p className="text-gray-700 dark:text-gray-200 font-medium">Você bebeu hoje?</p>
                    <div className="flex gap-3">
                      <Button 
                        onClick={() => handleCheckIn("alcohol", false)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white h-12"
                      >
                        Não bebi
                      </Button>
                      <Button 
                        onClick={() => handleCheckIn("alcohol", true)}
                        variant="outline"
                        className="flex-1 h-12 border-2"
                      >
                        Bebi
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-gray-700 dark:text-gray-200 font-medium">Você fumou hoje?</p>
                    <div className="flex gap-3">
                      <Button 
                        onClick={() => handleCheckIn("tobacco", false)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white h-12"
                      >
                        Não fumei
                      </Button>
                      <Button 
                        onClick={() => handleCheckIn("tobacco", true)}
                        variant="outline"
                        className="flex-1 h-12 border-2"
                      >
                        Fumei
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t">
                    <p className="text-gray-700 dark:text-gray-200 font-medium">Como você está se sentindo?</p>
                    <Input 
                      placeholder="Ex: ansioso, confiante, cansado..."
                      value={feeling}
                      onChange={(e) => setFeeling(e.target.value)}
                      className="h-12"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 space-y-3">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto">
                    <Heart className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                    Check-in de hoje completo!
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Volte amanhã para registrar seu progresso
                  </p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Chat com IA */}
          <TabsContent value="chat" className="space-y-4">
            <Card className="p-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-[500px] flex flex-col">
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div 
                      className={`max-w-[80%] p-3 rounded-2xl ${
                        msg.role === "user" 
                          ? "bg-blue-500 text-white" 
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                      }`}
                    >
                      <p className="text-sm sm:text-base">{msg.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-2">
                <Input 
                  placeholder="Escreva como você está se sentindo..."
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  className="flex-1"
                />
                <Button onClick={sendMessage} className="bg-blue-500 hover:bg-blue-600">
                  Enviar
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Progresso */}
          <TabsContent value="progress" className="space-y-4">
            <Card className="p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-6 text-gray-800 dark:text-gray-100">
                Seu Progresso
              </h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Álcool</span>
                    <span className="text-sm text-gray-600 dark:text-gray-300">{daysClean.alcohol} dias</span>
                  </div>
                  <Progress value={Math.min((daysClean.alcohol / 30) * 100, 100)} className="h-3" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Meta: 30 dias
                  </p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Cigarro</span>
                    <span className="text-sm text-gray-600 dark:text-gray-300">{daysClean.tobacco} dias</span>
                  </div>
                  <Progress value={Math.min((daysClean.tobacco / 30) * 100, 100)} className="h-3" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Meta: 30 dias
                  </p>
                </div>

                <div className="pt-4 border-t space-y-3">
                  <h4 className="font-semibold text-gray-800 dark:text-gray-100">Conquistas</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {daysClean.alcohol >= 1 && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-center">
                        <p className="text-2xl">🎯</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-200 mt-1">Primeiro dia</p>
                      </div>
                    )}
                    {daysClean.alcohol >= 7 && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-center">
                        <p className="text-2xl">⭐</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-200 mt-1">1 semana</p>
                      </div>
                    )}
                    {daysClean.tobacco >= 1 && (
                      <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg text-center">
                        <p className="text-2xl">💪</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-200 mt-1">Começou!</p>
                      </div>
                    )}
                    {daysClean.tobacco >= 7 && (
                      <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg text-center">
                        <p className="text-2xl">🏆</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-200 mt-1">1 semana</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
