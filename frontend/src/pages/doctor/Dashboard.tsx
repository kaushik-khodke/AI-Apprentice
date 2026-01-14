import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Users, Clock, CheckCircle, QrCode, Activity } from 'lucide-react'

export function DoctorDashboard() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [doctorData, setDoctorData] = useState<any>(null)
  const [consents, setConsents] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])

  useEffect(() => {
    fetchDoctorData()
    fetchConsents()
  }, [user])

  const fetchDoctorData = async () => {
    if (!user) return

    const { data } = await supabase
      .from('doctors')
      .select('*, profiles!inner(*)')
      .eq('id', user.id)
      .single()

    setDoctorData(data)
  }

  const fetchConsents = async () => {
    if (!user) return

    const { data } = await supabase
      .from('consent_requests')
      .select(`
        *,
        patient:patients!inner(
          id,
          health_id,
          profiles!inner(full_name, phone)
        )
      `)
      .eq('doctor_id', user.id)
      .order('created_at', { ascending: false })

    if (data) {
      setConsents(data)
      const uniquePatients = Array.from(
        new Map(
          data
            .filter(c => c.status === 'approved')
            .map(c => [c.patient.id, c.patient])
        ).values()
      )
      setPatients(uniquePatients)
    }
  }

  const stats = {
    totalPatients: patients.length,
    pendingRequests: consents.filter(c => c.status === 'pending').length,
    approvedConsents: consents.filter(c => c.status === 'approved').length,
  }

  if (!doctorData) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
    </div>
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
          <h1 className="text-4xl font-bold mb-2">
            {t('doctor.dashboard_title')}
          </h1>
          <p className="text-muted-foreground">
            Welcome back, Dr. {doctorData.profiles.full_name}
          </p>
          <p className="text-sm text-muted-foreground">
            {doctorData.hospital} • License: {doctorData.license_id || 'N/A'}
          </p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <Link to="/doctor/scan">
            <Card hover className="cursor-pointer bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white">
                  <QrCode className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">Scan Patient QR</h3>
                  <p className="text-sm text-muted-foreground">
                    Request access to patient records
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Card className="bg-gradient-to-br from-success/10 to-success/5">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center">
                <Activity className="w-8 h-8 text-success" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">Quick Stats</h3>
                <p className="text-sm text-muted-foreground">
                  {stats.totalPatients} patients • {stats.pendingRequests} pending
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">My Patients</p>
                  <p className="text-3xl font-bold">{stats.totalPatients}</p>
                </div>
                <Users className="w-10 h-10 text-primary opacity-50" />
              </div>
              <Link to="/doctor/patients">
                <Button variant="outline" size="sm" className="w-full">
                  View All
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Pending Requests</p>
                  <p className="text-3xl font-bold">{stats.pendingRequests}</p>
                </div>
                <Clock className="w-10 h-10 text-warning opacity-50" />
              </div>
              <Button variant="outline" size="sm" className="w-full" disabled>
                Awaiting Response
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Active Consents</p>
                  <p className="text-3xl font-bold">{stats.approvedConsents}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-success opacity-50" />
              </div>
              <Button variant="outline" size="sm" className="w-full" disabled>
                View Details
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Patients */}
        <Card>
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
          </CardHeader>
          <CardContent>
            {patients.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">
                  No patients yet. Scan a patient's QR code to request access.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {patients.map((patient) => (
                  <Link
                    key={patient.id}
                    to={`/doctor/patient/${patient.id}`}
                  >
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="p-4 rounded-lg border hover:border-primary transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{patient.profiles.full_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Health ID: {patient.health_id}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          View Records
                        </Button>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
