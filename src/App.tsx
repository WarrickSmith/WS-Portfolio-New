import { MotionConfig } from 'framer-motion'
import { useCallback, useState } from 'react'
import Contact from './components/contact/Contact'
import Hero from './components/hero/Hero'
import Footer from './components/layout/Footer'
import Header from './components/layout/Header'
import Preloader from './components/layout/Preloader'
import About from './components/sections/About'
import Method from './components/sections/Method'
import Stats from './components/sections/Stats'
import Toolkit from './components/sections/Toolkit'
import { VisitorTracker } from './components/VisitorTracker'
import Work from './components/work/Work'
import './styles/main.css'

const App = () => {
  const [ready, setReady] = useState(false)
  const handleReady = useCallback(() => setReady(true), [])

  return (
    <MotionConfig reducedMotion="user">
      <VisitorTracker />
      <Preloader onDone={handleReady} />
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-accent-primary focus:px-4 focus:py-2 focus:text-text-inverse"
      >
        Skip to work
      </a>
      <Header ready={ready} />
      <main className="relative">
        <div aria-hidden="true" className="column-rules" />
        <Hero ready={ready} />
        <Stats />
        <Work />
        <Method />
        <Toolkit />
        <About />
        <Contact />
      </main>
      <Footer />
      <div aria-hidden="true" className="grain" />
    </MotionConfig>
  )
}

export default App
