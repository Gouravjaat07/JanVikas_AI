'use client'

import { useState, useEffect, useRef } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { NAV, NAV_GROUPS } from '@/frontend/shared/constants'
import { ChevronDown, Bell, Menu, X } from 'lucide-react'

export function Header({ view, setView, role, setRole }) {
  const [openGroup, setOpenGroup] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const menuRef = useRef(null)

  useEffect(() => {
    fetch('/api/notifications').then(r => r.json()).then(d => setUnread(d.unread || 0)).catch(() => {})
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpenGroup(null) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const pick = (id) => { setView(id); setOpenGroup(null); setMobileOpen(false) }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-navy/10 shadow-sm">
      <div className="tricolor-line h-1" />
      <div className="container flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
        {/* Logo */}
        <button onClick={() => pick('home')} className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-navy flex items-center justify-center shrink-0">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white" />
            </div>
          </div>
          <div className="text-left min-w-0 hidden xs:block">
            <div className="font-bold text-navy leading-tight text-sm sm:text-base lg:text-lg truncate">JanVikas AI</div>
            <div className="hidden xl:block text-[10px] text-muted-foreground uppercase tracking-wider whitespace-nowrap">Government of India · Digital Governance</div>
          </div>
        </button>

        {/* Desktop nav (>= lg) — scrollable so it never breaks layout when items overflow */}
        <nav
          ref={menuRef}
          className="hidden lg:flex items-center gap-0.5 xl:gap-1 relative flex-1 min-w-0 overflow-x-auto scrollbar-hide"
        >
          {NAV.map(n => (
            <button key={n.id} onClick={() => pick(n.id)}
              className={`shrink-0 px-2 xl:px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium flex items-center gap-1 xl:gap-1.5 whitespace-nowrap transition ${view === n.id ? 'bg-navy text-white' : 'text-slate-700 hover:bg-navy/5'}`}>
              <n.icon className="w-4 h-4 shrink-0" /> {n.label}
            </button>
          ))}
          {NAV_GROUPS.map(g => {
            const isActive = g.items.some(i => i.id === view)
            const isOpen = openGroup === g.group
            return (
              <div key={g.group} className="relative shrink-0">
                <button onClick={() => setOpenGroup(isOpen ? null : g.group)}
                  className={`shrink-0 px-2 xl:px-2.5 py-2 rounded-md text-xs xl:text-sm font-medium flex items-center gap-1 xl:gap-1.5 whitespace-nowrap transition ${isActive ? 'bg-navy text-white' : 'text-slate-700 hover:bg-navy/5'}`}>
                  {g.group} <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>
                {isOpen && (
                  <div className="absolute top-full right-0 mt-1 w-[min(18rem,90vw)] bg-white border border-navy/10 rounded-lg shadow-xl z-50 p-1 max-h-[70vh] overflow-y-auto">
                    {g.items.map(i => (
                      <button key={i.id} onClick={() => pick(i.id)}
                        className={`w-full text-left px-3 py-2 rounded-md flex items-start gap-3 transition ${view === i.id ? 'bg-navy text-white' : 'hover:bg-navy/5'}`}>
                        <i.icon className={`w-4 h-4 mt-0.5 shrink-0 ${view === i.id ? '' : 'text-navy'}`} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{i.label}</div>
                          <div className={`text-[11px] ${view === i.id ? 'text-white/80' : 'text-slate-500'}`}>{i.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Right-side controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button onClick={() => pick('notifications')} className="relative p-2 rounded-md hover:bg-navy/5" aria-label="Notifications">
            <Bell className="w-5 h-5 text-navy" />
            {unread > 0 && <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center font-bold">{unread > 9 ? '9+' : unread}</span>}
          </button>
          <div className="hidden sm:block">
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="w-[90px] lg:w-[110px] h-9 border-navy/20 text-xs lg:text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="citizen">Citizen</SelectItem>
                <SelectItem value="mp">MP</SelectItem>
                <SelectItem value="official">Official</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Hamburger — mobile/tablet only */}
          <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-md hover:bg-navy/5" aria-label="Open menu">
            <Menu className="w-6 h-6 text-navy" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute top-0 right-0 h-full w-[88%] xs:w-[85%] max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right">
            <div className="tricolor-line h-1" />
            <div className="flex items-center justify-between p-4 border-b border-navy/10">
              <div className="font-bold text-navy">Menu</div>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-md hover:bg-navy/5" aria-label="Close menu">
                <X className="w-5 h-5 text-navy" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1.5 px-2">View as</div>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="w-full h-10 border-navy/20"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="citizen">Citizen</SelectItem>
                    <SelectItem value="mp">MP</SelectItem>
                    <SelectItem value="official">Official</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1.5 px-2">Main</div>
                <div className="space-y-1">
                  {NAV.map(n => (
                    <button key={n.id} onClick={() => pick(n.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-md flex items-center gap-3 transition ${view === n.id ? 'bg-navy text-white' : 'hover:bg-navy/5'}`}>
                      <n.icon className={`w-5 h-5 shrink-0 ${view === n.id ? '' : 'text-navy'}`} />
                      <span className="text-sm font-medium">{n.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {NAV_GROUPS.map(g => (
                <div key={g.group}>
                  <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1.5 px-2">{g.group}</div>
                  <div className="space-y-1">
                    {g.items.map(i => (
                      <button key={i.id} onClick={() => pick(i.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-md flex items-start gap-3 transition ${view === i.id ? 'bg-navy text-white' : 'hover:bg-navy/5'}`}>
                        <i.icon className={`w-5 h-5 mt-0.5 shrink-0 ${view === i.id ? '' : 'text-navy'}`} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{i.label}</div>
                          <div className={`text-[11px] ${view === i.id ? 'text-white/80' : 'text-slate-500'}`}>{i.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}