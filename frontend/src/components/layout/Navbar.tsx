import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { LanguageSwitcher } from '@/components/features/LanguageSwitcher'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from 'react-i18next'
import { Activity, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'

export function Navbar() {
  const { user, signOut } = useAuth()
  const { t } = useTranslation()

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Activity className="w-6 h-6 text-primary" />
            <span className="text-gradient">MyHealthChain</span>
          </Link>

          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            {user ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                <Button variant="outline" onClick={signOut}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/signup">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
