// components/Sidebar.tsx
"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Book, Microscope, FileText, BrainCircuit, Timer, LogOut, Menu, X, Play, Square } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const supabase = createClient()

  // Kronometre Mantığı
  useEffect(() => {
    let interval: any = null
    if (isActive) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000)
    } else {
      clearInterval(interval)
    }
    return () => clearInterval(interval)
  }, [isActive])

  const formatTime = (s: number) => {
    const hrs = Math.floor(s / 3600).toString().padStart(2, '0')
    const mins = Math.floor((s % 3600) / 60).toString().padStart(2, '0')
    const secs = (s % 60).toString().padStart(2, '0')
    return `${hrs}:${mins}:${secs}`
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const navItems = [
    { name: 'Scriptorium', icon: Book, href: '/scriptorium' },
    { name: 'Observatory', icon: Microscope, href: '/observatory' },
    { name: 'Trials', icon: FileText, href: '/trials' },
    { name: 'Cortex', icon: BrainCircuit, href: '/cortex' },
  ]

  return (
    <>
      {/* Mobile Toggle */}
      <button onClick={() => setIsOpen(!isOpen)} className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-paper border border-gold/30 text-gold">
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-background border-r border-crimson/20 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col`}>
        <div className="p-6">
          <Link href="/" className="text-2xl font-bold text-gold tracking-tighter block mb-1">
          MEDNEXUS
          </Link>
          <div className="h-[1px] w-full bg-gradient-to-r from-crimson/50 to-transparent"></div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <Link key={item.name} href={item.href} className="flex items-center gap-3 p-3 text-medMuted hover:text-gold hover:bg-white/5 rounded transition-all group">
              <item.icon size={20} className="group-hover:drop-shadow-[0_0_5px_#D4AF37]" />
              <span className="text-sm uppercase tracking-widest">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* Focus Zone: Pomodoro/Kronometre */}
        <div className="p-4 m-4 bg-paper border border-gold/10 rounded-sm">
          <div className="flex items-center gap-2 mb-2 text-ember text-[10px] uppercase tracking-tighter">
            <Timer size={14} /> Focus Session
          </div>
          <div className="text-2xl font-mono text-center text-medText mb-3 tracking-widest">
            {formatTime(seconds)}
          </div>
          <div className="flex justify-center gap-2">
            <button onClick={() => setIsActive(!isActive)} className="p-2 bg-background border border-gold/20 hover:border-gold/50 text-gold transition-colors">
              {isActive ? <Square size={14} /> : <Play size={14} />}
            </button>
            <button onClick={() => {setSeconds(0); setIsActive(false)}} className="p-2 text-medMuted hover:text-crimson text-xs uppercase tracking-widest">Reset</button>
          </div>
        </div>

        <button onClick={handleLogout} className="p-6 border-t border-crimson/10 flex items-center gap-3 text-medMuted hover:text-crimson transition-colors mt-auto">
          <LogOut size={20} />
          <span className="text-xs uppercase tracking-widest font-bold text-slate-500">End Session</span>
        </button>
      </aside>
    </>
  )
}