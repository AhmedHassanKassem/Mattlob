import { Suspense } from 'react'
import './i18n' // 🔥 Must be imported before App
import MattlobSpinner from './Containers/MattlobSpinners.tsx';
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Provider } from 'react-redux'
import store from './Redux/store.ts'
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')!).render(
  //  <StrictMode>
  <Provider store={store}>
    <BrowserRouter>
      <Suspense fallback={
        <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-50'>
          <MattlobSpinner variant="orbit" size="md" color="white" />
        </div>
      }>
        <App />
      </Suspense>
    </BrowserRouter>
  </Provider>
  // </StrictMode>
)
