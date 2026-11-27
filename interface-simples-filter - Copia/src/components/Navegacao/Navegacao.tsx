import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Button from 'react-bootstrap/Button';
import { Link, useNavigate } from 'react-router-dom';
import AuthRequests from '../../fetch/AuthRequests';

function Navegacao() {
    const navigate = useNavigate();
    const usuario = AuthRequests.getUsuario();

    const logout = () => {
        AuthRequests.removeToken();
        navigate('/login');
    };

    return <Navbar style={{ backgroundColor: 'var(--primaryColor)' }}>
        <Container>
            <Navbar.Brand as={Link} to="/">Home</Navbar.Brand>
            <Nav className="me-auto">
                {usuario && <Nav.Link as={Link} to="/pessoas">Pessoas</Nav.Link>}
            </Nav>
            {usuario ? <>
                <span className="me-3">Olá, {usuario.nome} ({usuario.role})</span>
                <Button variant="light" onClick={logout}>Sair</Button>
            </> : <>
                <Button as={Link as never} to="/cadastro" variant="outline-light" className="me-2">Cadastrar</Button>
                <Button as={Link as never} to="/login" variant="light">Login</Button>
            </>}
        </Container>
    </Navbar>;
}

export default Navegacao;