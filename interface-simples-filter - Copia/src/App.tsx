import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import PHome from './pages/PHome/PHome';
import PPessoa from './pages/PPessoas/PPessoas';
import PLogin from './pages/PLogin/PLogin';
import PCadastro from './pages/PCadastro/PCadastro';
import ProtectedRoute from './components/Rotas/ProtectedRoutes';

function App() {
    return <BrowserRouter>
        <Routes>
            <Route path="/" element={<PHome />} />
            <Route path="/login" element={<PLogin />} />
            <Route path="/cadastro" element={<PCadastro />} />
            <Route path="/pessoas" element={
                <ProtectedRoute roles={['admin', 'user']}>
                    <PPessoa />
                </ProtectedRoute>
            } />
        </Routes>
    </BrowserRouter>;
}

export default App;