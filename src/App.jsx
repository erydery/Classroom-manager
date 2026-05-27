import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Eleves from './pages/Eleves'
import EmploiDuTemps from './pages/EmploiDuTemps'
import Presences from './pages/Presences'
import Notes from './pages/Notes'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index                   element={<Dashboard />}      />
          <Route path="eleves"           element={<Eleves />}         />
          <Route path="emploi-du-temps"  element={<EmploiDuTemps />}  />
          <Route path="presences"        element={<Presences />}      />
          <Route path="notes"            element={<Notes />}          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}