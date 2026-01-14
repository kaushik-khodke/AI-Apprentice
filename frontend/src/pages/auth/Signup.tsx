import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { supabase } from '@/lib/supabase'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { UserPlus, Stethoscope } from 'lucide-react'

const signupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number'),
  hospital: z.string().optional(),
  licenseId: z.string().optional(),
})

type SignupFormData = z.infer<typeof signupSchema>

export function Signup() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const roleParam = searchParams.get('role')
  const [role, setRole] = useState<'patient' | 'doctor'>(
    roleParam === 'doctor' ? 'doctor' : 'patient'
  )
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  })

  const password = watch('password')
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { strength: 0, label: '' }
    let strength = 0
    if (pwd.length >= 8) strength++
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++
    if (/\d/.test(pwd)) strength++
    if (/[^a-zA-Z\d]/.test(pwd)) strength++
    
    const labels = ['', t('auth.weak'), t('auth.medium'), t('auth.strong'), t('auth.strong')]
    return { strength, label: labels[strength] }
  }

  const passwordStrength = getPasswordStrength(password || '')

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true)
    try {
      // Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })

      if (authError) throw authError

      if (authData.user) {
        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            role,
            full_name: data.fullName,
            phone: data.phone,
          })

        if (profileError) throw profileError

        // Create role-specific record
        if (role === 'patient') {
          const { error: patientError } = await supabase
            .from('patients')
            .insert({
              id: authData.user.id,
              health_id: '', // Will be set by trigger or edge function
            })
          if (patientError) throw patientError
        } else {
          const { error: doctorError } = await supabase
            .from('doctors')
            .insert({
              id: authData.user.id,
              hospital: data.hospital,
              license_id: data.licenseId,
            })
          if (doctorError) throw doctorError
        }

        navigate('/dashboard')
      }
    } catch (error: any) {
      alert(error.message || 'Signup failed')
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
            <CardTitle className="text-center text-2xl">
              {t('auth.signup')}
            </CardTitle>
            <div className="flex gap-2 mt-4">
              <Button
                type="button"
                variant={role === 'patient' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setRole('patient')}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                {t('auth.role_patient')}
              </Button>
              <Button
                type="button"
                variant={role === 'doctor' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setRole('doctor')}
              >
                <Stethoscope className="w-4 h-4 mr-2" />
                {t('auth.role_doctor')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                {...register('fullName')}
                placeholder={t('auth.full_name')}
                error={errors.fullName?.message}
              />
              <Input
                {...register('email')}
                type="email"
                placeholder={t('auth.email')}
                error={errors.email?.message}
              />
              <Input
                {...register('phone')}
                type="tel"
                placeholder={t('auth.phone')}
                error={errors.phone?.message}
              />
              <div>
                <Input
                  {...register('password')}
                  type="password"
                  placeholder={t('auth.password')}
                  error={errors.password?.message}
                />
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded ${
                            i <= passwordStrength.strength ? 'bg-primary' : 'bg-muted'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t('auth.password_strength')}: {passwordStrength.label}
                    </p>
                  </div>
                )}
              </div>

              {role === 'doctor' && (
                <>
                  <Input
                    {...register('hospital')}
                    placeholder={t('auth.hospital')}
                  />
                  <Input
                    {...register('licenseId')}
                    placeholder={t('auth.license')}
                  />
                </>
              )}

              <Button type="submit" className="w-full" isLoading={isLoading}>
                {t('auth.signup')}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                {t('auth.have_account')}{' '}
                <a href="/login" className="text-primary hover:underline">
                  {t('auth.login')}
                </a>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
