import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Shield, Lock, Bot, FileText, QrCode, Globe, ArrowRight } from 'lucide-react'

export function Landing() {
  const { t } = useTranslation()

  const features = [
    {
      icon: <QrCode className="w-8 h-8" />,
      title: t('landing.feature_1_title'),
      description: t('landing.feature_1_desc'),
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: t('landing.feature_2_title'),
      description: t('landing.feature_2_desc'),
    },
    {
      icon: <Bot className="w-8 h-8" />,
      title: t('landing.feature_3_title'),
      description: t('landing.feature_3_desc'),
    },
  ]

  const steps = [
    { number: 1, text: t('landing.step_1') },
    { number: 2, text: t('landing.step_2') },
    { number: 3, text: t('landing.step_3') },
    { number: 4, text: t('landing.step_4') },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative gradient-mesh py-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              {t('landing.hero_title')}
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {t('landing.hero_subtitle')}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/signup?role=patient">
                <Button size="lg" className="text-lg px-8">
                  {t('landing.cta_patient')}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/signup?role=doctor">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  {t('landing.cta_doctor')}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <Card hover className="h-full">
                  <CardHeader>
                    <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white mb-4">
                      {feature.icon}
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">
            {t('landing.how_it_works')}
          </h2>
          <div className="max-w-3xl mx-auto">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
                viewport={{ once: true }}
                className="flex items-start gap-4 mb-8"
              >
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  {step.number}
                </div>
                <div className="pt-2">
                  <p className="text-lg">{step.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SDG Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-8">{t('landing.sdg_title')}</h2>
          <div className="flex flex-wrap justify-center gap-6">
            {[3, 9, 10].map((sdg) => (
              <motion.div
                key={sdg}
                whileHover={{ scale: 1.05 }}
                className="w-32 h-32 rounded-xl bg-card border shadow-lg flex items-center justify-center text-4xl font-bold"
              >
                {sdg}
              </motion.div>
            ))}
          </div>
          <p className="mt-6 text-muted-foreground max-w-2xl mx-auto">
            {t('landing.sdg_3')} • {t('landing.sdg_9')} • {t('landing.sdg_10')}
          </p>
        </div>
      </section>
    </div>
  )
}
