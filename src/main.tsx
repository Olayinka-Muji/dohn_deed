import ReactDOM from 'react-dom/client';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/caveat/latin-500.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/anton/latin-400.css';
import './styles/global.css';
import App from './App';

// No StrictMode: its dev-only double mount would restart the WebGL intro.
ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
