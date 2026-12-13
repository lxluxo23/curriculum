import { Routes, Route } from 'react-router-dom'
import { TerminalProvider } from './contexts/TerminalContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { AsciiArtProvider } from './contexts/AsciiArtContext'
import { AudioProvider } from './contexts/AudioContext'
import { MusicPlayerProvider } from './contexts/MusicPlayerContext'
import MainLayout from './layouts/MainLayout'
import Terminal from './components/ui/Terminal'
import Resume from './pages/Resume'
import Home from './pages/Home'
import Music from './pages/Music'

function App() {
  return (
    <ThemeProvider>
      <AudioProvider>
        <AsciiArtProvider>
          <TerminalProvider>
            <MusicPlayerProvider>
              <MainLayout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/terminal" element={<Terminal />} />
                  <Route path="/cv" element={<Resume />} />
                  <Route path="/music" element={<Music />} />
                </Routes>
              </MainLayout>
            </MusicPlayerProvider>
          </TerminalProvider>
        </AsciiArtProvider>
      </AudioProvider>
    </ThemeProvider>
  )
}

export default App
