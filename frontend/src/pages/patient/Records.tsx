import React, { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { UploadWizard } from '@/components/features/UploadWizard'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { motion } from 'framer-motion'
import { 
  Upload, 
  Search,
  FileText,
  Download,
  Eye,
  Trash2,
  Calendar,
  RefreshCw
} from 'lucide-react'

interface Record {
  id: string
  record_type: string
  title: string
  record_date: string
  doctor_name?: string
  file_url?: string
  file_name?: string
  file_size?: number
  ipfs_hash?: string
  created_at: string
}

export default function Records() {
  const { user } = useAuth()
  const [records, setRecords] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)
  const [showUploadWizard, setShowUploadWizard] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    if (user) {
      fetchRecords()
    }
  }, [user])

  const fetchRecords = async () => {
    if (!user) {
      console.log('❌ No user found')
      return
    }

    console.log('🔄 Fetching records for user:', user.id)
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('records')
        .select('*')
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('❌ Database error:', error)
        throw error
      }

      console.log('✅ Fetched records:', data?.length || 0)
      console.log('📋 Records data:', data)
      setRecords(data || [])
    } catch (error: any) {
      console.error('❌ Error fetching records:', error)
      alert(`Error loading records: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (recordId: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return

    try {
      const { error } = await supabase
        .from('records')
        .delete()
        .eq('id', recordId)

      if (error) throw error

      alert('✅ Record deleted successfully')
      fetchRecords() // Refresh list
    } catch (error: any) {
      console.error('Delete error:', error)
      alert(`❌ Failed to delete: ${error.message}`)
    }
  }

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterType === 'all' || record.record_type === filterType
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: records.length,
    thisMonth: records.filter(r => {
      const recordDate = new Date(r.created_at)
      const now = new Date()
      return recordDate.getMonth() === now.getMonth() && 
             recordDate.getFullYear() === now.getFullYear()
    }).length,
    prescriptions: records.filter(r => r.record_type === 'prescription').length,
    labReports: records.filter(r => r.record_type === 'lab_report').length,
  }

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'prescription': return '💊'
      case 'lab_report': return '🔬'
      case 'imaging': return '🩻'
      case 'discharge_summary': return '📋'
      case 'vaccination': return '💉'
      default: return '📄'
    }
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Recent Records</h1>
            <p className="text-muted-foreground">Manage and view your medical records securely</p>
          </div>
          
            <Button onClick={() => setShowUploadWizard(true)} size="lg" className="gap-2">
              <Upload className="w-5 h-5" />
              Upload Record
            </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="glass-card border-primary/20">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Total Records</p>
              <p className="text-3xl font-bold text-primary">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-success/20">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">This Month</p>
              <p className="text-3xl font-bold text-success">{stats.thisMonth}</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-warning/20">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Prescriptions</p>
              <p className="text-3xl font-bold text-warning">{stats.prescriptions}</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-secondary/20">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Lab Reports</p>
              <p className="text-3xl font-bold text-secondary">{stats.labReports}</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Filter records by type"
          >
            <option value="all">All Records</option>
            <option value="prescription">Prescriptions</option>
            <option value="lab_report">Lab Reports</option>
            <option value="imaging">Imaging</option>
            <option value="discharge_summary">Discharge Summary</option>
            <option value="vaccination">Vaccination</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Records List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
            <p className="text-muted-foreground mt-4">Loading records...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No records found</h3>
              <p className="text-muted-foreground mb-6">
                {records.length === 0 
                  ? "You haven't uploaded any medical records yet" 
                  : "No records match your search"}
              </p>
              <Button onClick={() => setShowUploadWizard(true)}>
                <Upload className="w-4 h-4 mr-2" />
                Upload First Record
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredRecords.map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card hover className="glass-card">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="text-4xl">{getRecordIcon(record.record_type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="font-semibold text-lg">{record.title}</h3>
                            {record.ipfs_hash && (
                              <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary flex items-center gap-1 whitespace-nowrap">
                                🌐 IPFS
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(record.record_date).toLocaleDateString()}
                            </span>
                            {record.doctor_name && (
                              <span>Dr. {record.doctor_name}</span>
                            )}
                            {record.file_name && (
                              <span>{record.file_name} • {formatFileSize(record.file_size)}</span>
                            )}
                          </div>
                          {record.ipfs_hash && (
                            <div className="text-xs text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded inline-block">
                              IPFS: {record.ipfs_hash.substring(0, 30)}...
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        {record.file_url && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(record.file_url, '_blank')}
                              title="View on IPFS"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const a = document.createElement('a')
                                a.href = record.file_url!
                                a.download = record.file_name || 'download'
                                a.target = '_blank'
                                a.click()
                              }}
                              title="Download from IPFS"
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(record.id)}
                          className="text-error hover:bg-error/10"
                          title="Delete record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <UploadWizard
        open={showUploadWizard}
        onClose={() => setShowUploadWizard(false)}
        onSuccess={() => {
          console.log('✅ Upload successful, refreshing records...')
          fetchRecords()
        }}
      />
    </div>
  )
}
