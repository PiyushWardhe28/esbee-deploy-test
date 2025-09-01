// src/main.jsx
import React from 'react';
import './index.css';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import { ProjectProvider } from './context/ProjectContext';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';
import ErrorBoundary from './components/ErrorBoundary';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ProjectProvider>
            <BrowserRouter>
                <ErrorBoundary>
                    <App />
                    <ToastContainer position="top-center" autoClose={1500} />
                </ErrorBoundary>
            </BrowserRouter>
        </ProjectProvider>
    </React.StrictMode>
);
