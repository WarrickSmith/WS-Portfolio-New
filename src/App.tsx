import Contact from './components/contact/Contact'
import Hero from './components/hero/Hero'
import Footer from './components/layout/Footer'
import Header from './components/layout/Header'
import About from './components/sections/About'
import Method from './components/sections/Method'
import { VisitorTracker } from './components/VisitorTracker'
import Work from './components/work/Work'
import './styles/main.css'

const App = () => (
  <div id="top">
    <VisitorTracker />
    <a href="#work" className="skip">Skip to work</a>
    <Header />
    <main>
      <Hero />
      <Work />
      <Method />
      <About />
      <Contact />
    </main>
    <Footer />
  </div>
)

export default App
