import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import './MainLayout.css'

const MainLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth > 768
  )

  const toggleSidebar = () => {
    setIsSidebarOpen((previousState) => !previousState)
  }

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(max-width: 768px)'
    )

    const handleScreenChange = (
      event: MediaQueryListEvent
    ) => {
      setIsSidebarOpen(!event.matches)
    }

    mediaQuery.addEventListener(
      'change',
      handleScreenChange
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleScreenChange
      )
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSidebarOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [])

  return (
    <div
      className={`main-layout ${
        isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'
      }`}
    >
      {isSidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Fermer le menu latéral"
        />
      )}

      <div className="layout-sidebar">
        <Sidebar />
      </div>

      <div className="layout-main">
        <Navbar
          onToggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
        />

        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout