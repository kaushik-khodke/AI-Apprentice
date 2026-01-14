import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal, ModalContent, ModalHeader, ModalTitle } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { ConsentInbox } from '@/components/features/ConsentInbox'
import { useAuth } from '@/hooks/useAuth'
import { supabase, callEdgeFunction } from '@/lib/supabase'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Shield, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

export function Consent() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [consents, setConsents] = useState<any[]>([])
  const [showPinModal, setShowPinModal] = useState(false)
  const [selectedConsentId, setSelectedConsentId] = useState<string | null>(null)
  const [pin, setPin] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    fetchConsents()
  }, [user])

  const fetchConsents = async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('consent_requests')
      .select(`
        *,
        doctor:doctors!inner(
          id,
          hospital,
          license_id,
          profiles!inner(full_name)
        )
      `)
      .eq('patient_id', user.id)
      .order('created_at', { ascending: false })

    if (!error && data) {
      const formattedConsents = data.map(c => ({
        ...c,
        doctor_name: c.doctor.profiles.full_name,
        hospital: c.doctor.hospital,
      }))
      setConsents(formattedConsents)
    }
  }

  const handleApprove = (consentId: string) => {
    setSelectedConsentId(consentId)
    setShowPinModal(true)
  }

  const handleDeny = async (consentId: string) => {
    if (!confirm('Are you sure you want to deny this consent request?')) return

    setIsProcessing(true)
    try {
      const response = await callEdgeFunction('respond_consent', {
        consentId,
        approved: false,
      })

      if (response.success) {
        alert('Consent denied')
        fetchConsents()
      } else {
        alert(response.error)
      }
    } catch (error) {
      alert('Failed to deny consent')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleConfirmApprove = async () => {
    if (!/^\d{6}$/.test(pin)) {
      alert('PIN must be 6 digits')
      return
    }

    setIsProcessing(true)
    try {
      const response = await callEdgeFunction('respond_consent', {
        consentId: selectedConsentId,
        approved: true,
        pin,
      })

      if (response.success) {
        alert('Consent approved!')
        setShowPinModal(false)
        setPin('')
        setSelectedConsentId(null)
        fetchConsents()
      } else {
        alert(response.error)
      }
    } catch (error) {
      alert('Failed to approve consent')
    } finally {
      setIsProcessing(false)
    }
  }

  const stats = {
    pending: consents.filter(c => c.status === 'pending').length,
    approved: consents.filter(c => c.status === 'approved').length,
    denied: consents.filter(c => c.status === 'denied').length,
    expired: consents.filter(c => c.status === 'expired').length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">{t('consent.title')}</h1>
          <p className="text-muted-foreground">
            Manage doctor access to your medical records
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-warning/10 to-warning/5">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-success/10 to-success/5">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold">{stats.approved}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-error/10 to-error/5">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-error/20 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-error" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Denied</p>
                <p className="text-2xl font-bold">{stats.denied}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-muted/10 to-muted/5">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold">{stats.expired}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Card */}
        <Card className="mb-8 border-primary/30 bg-primary/5">
          <CardContent className="p-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-semibold mb-1">Your Data, Your Control</h3>
              <p className="text-sm text-muted-foreground">
                You have full control over who can access your medical records. Approve or deny requests,
                set expiry dates, and revoke access at any time. All actions are logged for your security.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Consent List */}
        <Card>
          <CardHeader>
            <CardTitle>Consent Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <ConsentInbox
              requests={consents}
              onApprove={handleApprove}
              onDeny={handleDeny}
            />
          </CardContent>
        </Card>
      </div>

      {/* PIN Modal */}
      <Modal open={showPinModal} onOpenChange={setShowPinModal}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{t('consent.enter_pin')}</ModalTitle>
          </ModalHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your Smart PIN to approve this consent request. This ensures only you can
              grant access to your medical records.
            </p>
            <Input
              type="password"
              placeholder="Enter 6-digit PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              autoFocus
            />
            <div className="flex gap-2">
              <Button
                onClick={handleConfirmApprove}
                className="flex-1"
                isLoading={isProcessing}
                disabled={pin.length !== 6}
              >
                {t('consent.approve')}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowPinModal(false)
                  setPin('')
                }}
              >
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </div>
  )
}
