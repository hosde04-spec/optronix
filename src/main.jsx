import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { HelmetProvider } from 'react-helmet-async'
import SupportChatBot from "../src/components/chatbot/SupportChatBot.jsx";

ReactDOM.createRoot(document.getElementById('root')).render(
    // <React.StrictMode>
    <HelmetProvider>
        <App />
        <SupportChatBot />
    </HelmetProvider>
    // </React.StrictMode>,
)