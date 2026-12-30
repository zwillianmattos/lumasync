import '@fontsource/poppins/latin-300.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './styles/index.css'
import { createRoot } from 'react-dom/client'
import { App } from './app/App.tsx'
import { connect } from './lib/connection.ts'

connect()
createRoot(document.getElementById('root')!).render(<App />)
