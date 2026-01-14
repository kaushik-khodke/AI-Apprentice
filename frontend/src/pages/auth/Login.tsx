import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { supabase } from '@/lib/supabase'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { LogIn } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) throw error

      navigate('/dashboard')
    } catch (error: any) {
      alert(error.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center gradient-mesh p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader>
            <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white mx-auto mb-4">
              <LogIn className="w-6 h-6" />
            </div>
            <CardTitle className="text-center text-2xl">
              {t('auth.login')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                {...register('email')}
                type="email"
                placeholder={t('auth.email')}
                error={errors.email?.message}
              />
              <Input
                {...register('password')}
                type="password"
                placeholder={t('auth.password')}
                error={errors.password?.message}
              />

              <Button type="submit" className="w-full" isLoading={isLoading}>
                {t('auth.login')}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                {t('auth.no_account')}{' '}
                <a href="/signup" className="text-primary hover:underline">
                  {t('auth.signup')}
                </a>
              </p>

              <div className="pt-4 border-t">
                <p className="text-xs text-center text-muted-foreground mb-2">
                  Demo Accounts:
                </p>
                <p className="text-xs text-center font-mono">
                  patient@demo.com / Demo@1234<br />
                  doctor@demo.com / Demo@1234
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
