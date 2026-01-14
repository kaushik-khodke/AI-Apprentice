import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ChatBubble } from '@/components/ui/ChatBubble'
import { VoiceButton } from '@/components/ui/VoiceButton'
import { callEdgeFunction } from '@/lib/supabase'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, AlertTriangle, Mic, Volume2 } from 'lucide-react'

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: string
}

export function Chat() {
  const { t, i18n } = useTranslation()
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showEmergency, setShowEmergency] = useState(false)
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const [isProcessingVoice, setIsProcessingVoice] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const addMessage = (text: string, isUser: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date().toLocaleTimeString(),
    }
    setMessages((prev) => [...prev, newMessage])
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage = inputValue
    addMessage(userMessage, true)
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await callEdgeFunction('chat_text', {
        message: userMessage,
        language: i18n.language,
      })

      if (response.success) {
        addMessage(response.data.response, false)
        setShowEmergency(response.data.isEmergency)
      } else {
        addMessage(t('chat.error') || 'Sorry, something went wrong.', false)
      }
    } catch (error) {
      addMessage('Network error. Please try again.', false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceRecording = async (audioBlob: Blob) => {
    setIsProcessingVoice(true)
    addMessage(t('chat.listening'), true)

    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')
      formData.append('language', i18n.language)

      const response = await callEdgeFunction('chat_voice', formData, true)

      if (response.success) {
        // Update user message with transcript
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1].text = response.data.transcript
          return updated
        })

        addMessage(response.data.response, false)

        // Play audio response
        const audio = new Audio(`data:audio/mp3;base64,${response.data.audioBase64}`)
        audio.play()

        setShowEmergency(response.data.isEmergency)
      } else {
        addMessage('Voice processing failed.', false)
      }
    } catch (error) {
      addMessage('Voice error. Please try again.', false)
    } finally {
      setIsProcessingVoice(false)
    }
  }

  const quickActions = [
    t('chat.quick_1'),
    t('chat.quick_2'),
    t('chat.quick_3'),
    t('chat.quick_4'),
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 p-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-4xl font-bold mb-2">{t('chat.title')}</h1>
          <p className="text-muted-foreground">{t('chat.subtitle')}</p>
        </motion.div>

        <AnimatePresence>
          {showEmergency && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-4"
            >
              <Card className="border-error bg-error/10">
                <CardContent className="p-4 flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-error" />
                  <p className="font-semibold text-error">{t('chat.emergency_banner')}</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="mb-4">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {t('chat.disclaimer')}
            </p>
          </CardContent>
        </Card>

        <Card className="mb-4 h-[60vh] flex flex-col">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Conversation</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={!isVoiceMode ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setIsVoiceMode(false)}
                >
                  Text
                </Button>
                <Button
                  variant={isVoiceMode ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setIsVoiceMode(true)}
                >
                  <Mic className="w-4 h-4 mr-1" />
                  Voice
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-2xl mb-4">
                  🤖
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  Hello! I'm your AI Health Assistant
                </h3>
                <p className="text-muted-foreground mb-6">
                  Ask me anything about your health history or get health tips
                </p>
                <div className="grid grid-cols-2 gap-2 max-w-md">
                  {quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setInputValue(action)
                        setTimeout(handleSendMessage, 100)
                      }}
                    >
                      {action}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message.text}
                isUser={message.isUser}
                timestamp={message.timestamp}
              />
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
                <span className="ml-2">{t('chat.thinking')}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </CardContent>

          <div className="border-t p-4">
            {!isVoiceMode ? (
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={t('chat.input_placeholder')}
                  disabled={isLoading}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputValue.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <p className="text-sm text-muted-foreground">
                  {isProcessingVoice ? t('chat.speaking') : t('chat.press_to_talk')}
                </p>
                <VoiceButton
                  onRecordingComplete={handleVoiceRecording}
                  isProcessing={isProcessingVoice}
                />
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
